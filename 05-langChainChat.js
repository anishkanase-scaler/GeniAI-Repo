import { llm } from "./04-langChain";
import express from "express";

const app = express();
app.use(express.json())

app.post("/chat", async (req, res) => {
    const { prompt } = req.body;
    try {
        const response = await llm.invoke(prompt);
        res.send({
            response: response
        });
    } catch(error) {
        res.status(401).json({
            error : error
        });
    }
})
const port = process.env.port;
app.listen(port) 