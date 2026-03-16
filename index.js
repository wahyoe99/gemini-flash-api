import 'dotenv/config';

if (!process.env.GEMINI_API_KEY) {
  console.error('ERROR: GEMINI_API_KEY missing in .env file.');
  console.error('Get free key: https://aistudio.google.com/app/apikey');
  process.exit(1);
}

import express from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
const GEMINI_MODEL = "gemini-3-flash-preview";
app.use(express.json());

const PORT = 3000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));

app.post('/generate-text',async(req, res) => {
    const {prompt} = req.body;
    if (!prompt) {
        return res.status(400).json({message: 'Missing prompt'});
    }
    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });
        res.status(200).json({result: response.text});
    } catch(e) {
        console.error('API Error:', e);
        res.status(500).json({message: e.message})    
    }
});

app.post('/generate-from-image', upload.single('image'),async(req, res) => {
    const {prompt} = req.body;
    const base64Image = req.file.buffer.toString('base64');
    if (!prompt) {
        return res.status(400).json({message: 'Missing prompt'});
    }

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {text: prompt, type: 'text'},
                {inlineData: {data: base64Image, mimeType: req.file.mimetype}}
            ]
        });
        res.status(200).json({result: response.text});
    } catch(e) {
        console.error('API Error:', e);
        res.status(500).json({message: e.message})    
    }
});

app.post('/generate-from-document', upload.single('document'),async(req, res) => {
    const {prompt} = req.body;
    const base64Document = req.file.buffer.toString('base64');

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {text: prompt ?? "tolong buat ringkasan dari dokumen berikut", type: 'text'},
                {inlineData: {data: base64Document, mimeType: req.file.mimetype}}
            ]
        });
        res.status(200).json({result: response.text});
    } catch(e) {
        console.error('API Error:', e);
        res.status(500).json({message: e.message})    
    }
});

app.post('/generate-from-audio', upload.single('audio'),async(req, res) => {
    const {prompt} = req.body;
    const base64Audio = req.file.buffer.toString('base64');

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {text: prompt ?? "tolong buatkan transkrip dari rekaman berikut", type: 'text'},
                {inlineData: {data: base64Audio, mimeType: req.file.mimetype}}
            ]
        });
        res.status(200).json({result: response.text});
    } catch(e) {
        console.error('API Error:', e);
        res.status(500).json({message: e.message})    
    }
});