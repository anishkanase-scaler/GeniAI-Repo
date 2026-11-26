import express from 'express'
import { ai, model } from './01-sdk-client.js'

const app = express();
// console.log("Hi")
app.use(express.json());


const port = 8080
app.get('/',(req, res) => {
    res.send("Hello")
})

app.post('/chat', async (req,res) => {
    try {
        const { prompt } = req.body;
        
        // const{ name, prompt } = req.body;
        // const prompt = req.body.prompt;
        // const name = req.body.name;
        // const email = req.body.email;
        // const body = req.body;
        // {
        //     prompt: najfadn,
        //     name: jasfnjafsn 
        // }
        // body.prompt

        console.log(prompt)
        const result = await ai.models.generateContent({model, contents: prompt})
        return res.json({response: result.text})
    }
    catch (error) {
        console.log(error)
    }
})

app.listen(port, () => {

})