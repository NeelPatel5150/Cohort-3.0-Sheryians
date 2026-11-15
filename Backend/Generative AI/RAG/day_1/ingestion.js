import { CohereEmbeddings } from "@langchain/cohere";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import fs from "fs/promises";
import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";
import { PDFParse } from "pdf-parse";

const parser = new PDFParse({
  data: await fs.readFile("./story.pdf"),
});

//-------Extract the all text from the PDF File
const text = (await parser.getText({ pageJoiner: "" })).text;

const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 100,
});

//-------Split the text into chunks
const chunks = await textSplitter.splitText(text);

//-------Initialize the Cohere Embeddings model
const embeddings = new CohereEmbeddings({
  model: "embed-v5.0-fast",
  apiKey: process.env.COHERE_API_KEY,
});

//-------Generate embeddings for each chunk
const vectors = await embeddings.embedDocuments(chunks);

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

const index = pc.index({
  name: "cohort-rag",
  host: "https://cohort-rag-0qs7jq7.svc.aped-4627-b74a.pinecone.io",
});

await index.documents.upsert({
  documents:vectors.map((vector, index) => ({
    _id: `chunk-${index}`,
    embedding: vector,
    content: chunks[index],
  })),
})


