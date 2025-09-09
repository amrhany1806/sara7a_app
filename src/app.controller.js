import { connectDB } from "./DB/connection.js";
import { authRouter, messageRouter, userRouter } from "./modules/index.js";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { globalErrorHandler } from "./utils/error/error.js";

export function bootstrap(app, express) {

    const limiter = rateLimit({
        windowMs: 60 * 1000,
        limit: 3,
        handler: (req, res, next, options) => {
            throw new Error(options.message, { cause: options.statusCode });

        },
        skipSuccessfulRequests: true,
        identifier: (req, res, next) => {
            return req.ip;
        }
    });

    app.use("/auth/login",limiter)
    app.use("/auth/resetPassword",limiter)


    app.use(express.json());
    app.use("/uploads", express.static("uploads"))
    app.use(cors({
        origin: "*"
    }));
    app.use("/auth", authRouter);
    app.use("/user", userRouter);
    app.use("/message", messageRouter);


    app.use(globalErrorHandler)

    connectDB()

}
