import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import orderRoutes from './src/routes/orderRoutes';
import userRoutes from './src/routes/userRoutes';
import walletRoutes from './src/routes/walletRoutes';
import storeRoutes from './src/routes/storeRoutes';
import home from './src/routes/home';

const port: number = 3000;
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api", storeRoutes);
app.use("/api", home);
app.use("/api", walletRoutes);
 
app.listen(port, ()=> {
    console.log("Servidor rodando", port)
})  


