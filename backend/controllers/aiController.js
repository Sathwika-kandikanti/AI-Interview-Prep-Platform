const { GoogleGenAI } = require("@google/genai");
const { conceptExplainPrompt, questionAnswerPrompt } = require("../utils/prompts");

const ai = new GoogleGenAI({});

// @desc    Generate interview questions and answers using Gemini
// @route   POST /api/ai/generate-questions
// @access  Private
const generateInterviewQuestions = async (req, res) => {
    try {
        const { role, experience, topicsToFocus, numberOfQuestions } = req.body;

        if( !role || !experience || !topicsToFocus || !numberOfQuestions ){
            return res.status(400).json({ message: "Missing required fields"});
        }

        const prompt = questionAnswerPrompt( role, experience, topicsToFocus, numberOfQuestions);
            console.log({
                    GOOGLE_GENAI_USE_VERTEXAI: process.env.GOOGLE_GENAI_USE_VERTEXAI,
                    GOOGLE_CLOUD_PROJECT: process.env.GOOGLE_CLOUD_PROJECT,
                    GOOGLE_CLOUD_LOCATION: process.env.GOOGLE_CLOUD_LOCATION,
                    MODEL_NAME: process.env.MODEL_NAME,
                });
            const response = await ai.models.generateContent({
                model: process.env.MODEL_NAME,
                contents: prompt,
            });

        let rawText = response.text;

        // Clean it: Remove ```json and ``` from beginning and end
        const cleanedText = rawText
            .replace(/^```json\s*/, "") // remove starting ```json
            .replace(/```$/, "") // remove ending ```
            .trim(); // remove extra spaces

        // Now safe to parse
        const data = JSON.parse(cleanedText);

        res.status(200).json(data);       
    } catch (error) {
        console.error("Gemini Error:", error);
        res.status(500).json({ message: "Failed to generate questions", error: error.message, });
    }
};


// @desc    Generate explains a interview question
// @route   POST /api/ai/generate-explanation
// @access  Private
const generateConceptExplanation = async (req, res) => {
     console.log("generateInterviewQuestions called");
     try {
        const { question } = req.body;
        if(!question){
            return res.status(400).json({ message: "Missing required fields" });
        }

        const prompt = conceptExplainPrompt(question);

       const response = await ai.models.generateContent({
            model: process.env.MODEL_NAME,
            contents: prompt,
        });

        let rawText = response.text;

        // Clean it: Remove ```json and ``` from beginning and end
        const cleanedText = rawText
            .replace(/^```json\s*/, "") //remove starting ```json
            .replace(/```$/, "") // remove ending
            .trim(); // remove extra spaces

        // Now safe to parse
        const data = JSON.parse(cleanedText);

        res.status(200).json(data);
    } catch (error) {
        console.error("Gemini Error:", error);
        res.status(500).json({ message: "Failed to generate questions", error: error.message, });     
    }
};

module.exports = { generateInterviewQuestions, generateConceptExplanation };
