import "dotenv/config";
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import path from 'path';
import pool from "./config/db.js";
import { setupSwagger } from './swagger.js';
const app = express();

// import routes
import authRoutes from "./routes/authRoutes.js";
import otpRoutes from "./routes/otpRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import passwordRoutes from './routes/passwordRoutes.js';
import referralRoutes from './routes/referralRoutes.js';
import networkRoutes from './routes/networkRoutes.js';
import packageRoutes from './routes/packageRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import kycRoutes from './routes/kycRoutes.js';
import earningsRoutes from './routes/earningsRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import rankRoutes from './routes/rankRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import supportRoutes from './routes/support.js';
import adminCommissionRoutes from './routes/admin/commissionRoutes.js';
import adminPaymentRoutes from './routes/admin/paymentRoutes.js';
import adminOrderRoutes from './routes/admin/orderRoutes.js';
import adminNetworkRoutes from './routes/admin/networkRoutes.js';
import adminUserRoutes from './routes/admin/userRoutes.js';
import adminPackageRoutes from './routes/admin/packageRoutes.js';
import adminDashboardRoutes from './routes/admin/dashboardRoutes.js';
import adminWalletRoutes from './routes/admin/walletRoutes.js';
import adminRankRoutes from './routes/admin/rankRoutes.js';
import adminReportRoutes from './routes/admin/reportRoutes.js';
import eduvoraPayRoutes from './routes/eduvoraPayRoutes.js';
import legalRoutes from './routes/legal.routes.js';
import faqRoutes from './routes/faq.routes.js';



const allowedOrigins = [
    process.env.FRONTEND_URL,
    process.env.ADMIN_PORTAL_URL,
    process.env.SUPPORT_PORTAL_URL,
    process.env.EDUVORA_PAY_URL,
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    "http://15.252.27.77:2000",
    "https://eduvoraqa.eduvora.co.in",
].filter(Boolean);

// Cors configuration
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true, // This allows the cookies to be sent back and forth
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Cookie']
}));

app.use(express.json({
    verify: (req, res, buf) => {
        if (req.originalUrl && req.originalUrl.includes('/api/eduvora-pay/webhook')) {
            req.rawBody = buf.toString('utf8');
        }
    }
}));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//Added to serve static files from the network path
const avatarPath = process.env.PROFILE_AVATAR_PATH;
app.use('/avatars', express.static(avatarPath));


// app.get("/", async (req, res) => {
//     try {
//         const result = await pool.request().query("SELECT * FROM dbo.Tb_User");
//         res.json(result.recordset);
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// });


// routes 
app.use("/auth", authRoutes);
app.use('/otp', otpRoutes);
app.use('/profile', profileRoutes);
app.use('/password', passwordRoutes);
app.use('/referral', referralRoutes);
app.use('/network', networkRoutes);
app.use('/packages', packageRoutes);
app.use('/payment', paymentRoutes);
app.use('/kyc', kycRoutes);
app.use('/earnings', earningsRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/orders', orderRoutes);
app.use('/ranks', rankRoutes);
app.use('/courses', courseRoutes);
app.use('/support', supportRoutes);
app.use('/admin/commissions', adminCommissionRoutes);
app.use('/admin/payments', adminPaymentRoutes);
app.use('/admin/orders', adminOrderRoutes);
app.use('/admin/network', adminNetworkRoutes);
app.use('/admin/users', adminUserRoutes);
app.use('/admin/packages', adminPackageRoutes);
app.use('/admin/dashboard', adminDashboardRoutes);
app.use('/admin/wallet', adminWalletRoutes);
app.use('/admin/ranks', adminRankRoutes);
app.use('/admin/reports', adminReportRoutes);
app.use('/api/eduvora-pay', eduvoraPayRoutes);
app.use(legalRoutes);
app.use(faqRoutes);

const userDataPath = process.env.USER_DATA_PATH;
app.use('/UserData', express.static(userDataPath));

// Upload / multer error handler
app.use((err, req, res, next) => {
  if (err?.code === 'MALWARE_DETECTED') {
    return res.status(422).json({ message: 'The uploaded file was rejected because it may contain malware.' });
  }
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'File is too large.' });
  }
  if (err?.name === 'MulterError' || /Only (PNG|JPG|JPG and PNG)|Invalid or unsupported|Could not verify/i.test(err?.message || '')) {
    return res.status(400).json({ message: err.message });
  }
  next(err);
});

// Setup Swagger UI Documentation
setupSwagger(app);

const PORT = process.env.PORT;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});