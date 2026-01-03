import express from "express";
import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";

import authRotes from "./routes/auth.route.js";
import userRotes from "./routes/user.route.js";
import chatRotes from "./routes/chat.route.js";
import { connectDB } from "./lib/db.js";

const app = express()
const PORT  = process.env.PORT;

const __dirname = path.resolve();
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true,
}));

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",authRotes)
app.use("/api/users",userRotes)
app.use("/api/chat",chatRotes)

if(process.env.NODE_ENV==="production"){
    app.use(express.static(path.join(__dirname,"../frontend/dist")));
    app.get("*",(req,res)=>{
        res.sendFile(path.join(__dirname,"../frontend","dist","index.html"));
    })
}

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
    connectDB();
})