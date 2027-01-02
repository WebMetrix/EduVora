from pathlib import Path
import pyodbc
from worker.config import SQLSERVER_CONN_STR
from worker.logger import get_logger

log = get_logger(__name__)


class NonRetryableStorageError(RuntimeError):
    """Raised when AudioBooks repository path in Tb_FileRepositoryMaster is missing or unreachable."""


def resolve_audiobook_output_dir() -> Path:
    """Resolve AudioBooks output base directory strictly from Tb_FileRepositoryMaster via dbo.EV_GetFileRepositoryPath."""
    if not SQLSERVER_CONN_STR:
        msg = "SQLSERVER_CONN_STR is not configured; cannot resolve AudioBooks path from Tb_FileRepositoryMaster."
        log.error(msg)
        raise NonRetryableStorageError(msg)

    last_err = ""
    try:
        with pyodbc.connect(SQLSERVER_CONN_STR, autocommit=True, timeout=10) as conn:
            cursor = conn.cursor()
            for doc_type, append_sub in (("AudioBooks", None), ("PackageContent", "AudioBooks")):
                cursor.execute("EXEC dbo.EV_GetFileRepositoryPath ?", doc_type)
                row = cursor.fetchone()
                raw_path = str(row[0]).strip() if row and row[0] else ""
                if not raw_path:
                    log.warning("Tb_FileRepositoryMaster returned no active RepositoryPath for '%s'.", doc_type)
                    continue

                candidate = Path(raw_path) / append_sub if append_sub else Path(raw_path)
                try:
                    candidate.mkdir(parents=True, exist_ok=True)
                    probe = candidate / ".eduvora_write_probe"
                    probe.write_text("ok", encoding="utf-8")
                    probe.unlink(missing_ok=True)
                    return candidate
                except Exception as mk_exc:
                    last_err = f"RepoMaster path '{candidate}' for '{doc_type}' is unreachable or not writable: {mk_exc}"
                    log.error(last_err)
    except Exception as exc:
        last_err = f"RepoMaster lookup failed while resolving AudioBooks path: {exc}"
        log.error(last_err)

    raise NonRetryableStorageError(
        last_err or "AudioBooks storage path is not configured or inactive in Tb_FileRepositoryMaster."
    )


def update_job_status(
    job_id: str,
    status: str,
    script_path: str | None = None,
    audio_path: str | None = None,
    duration_sec: int | None = None,
    error_message: str | None = None,
    file_size_text: str | None = None,
) -> None:
    """Update ChapterAudioJobs lifecycle strictly via SQL Server stored procedure."""
    if not SQLSERVER_CONN_STR:
        log.warning("SQLSERVER_CONN_STR is not configured; skipping DB update for job %s (%s).", job_id, status)
        return

    with pyodbc.connect(SQLSERVER_CONN_STR, autocommit=True, timeout=15) as conn:
        cursor = conn.cursor()
        try:
            if file_size_text is not None:
                cursor.execute(
                    "EXEC EV_UpdateChapterAudioJobStatus ?, ?, ?, ?, ?, ?, ?",
                    job_id,
                    status,
                    script_path,
                    audio_path,
                    duration_sec,
                    error_message,
                    file_size_text,
                )
            else:
                cursor.execute(
                    "EXEC EV_UpdateChapterAudioJobStatus ?, ?, ?, ?, ?, ?",
                    job_id,
                    status,
                    script_path,
                    audio_path,
                    duration_sec,
                    error_message,
                )
        except pyodbc.Error as exc:
            if file_size_text is not None and "too many arguments" in str(exc).lower():
                cursor.execute(
                    "EXEC EV_UpdateChapterAudioJobStatus ?, ?, ?, ?, ?, ?",
                    job_id,
                    status,
                    script_path,
                    audio_path,
                    duration_sec,
                    error_message,
                )
            else:
                raise
    log.info("Updated DB job %s -> %s", job_id, status)
