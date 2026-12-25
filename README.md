<div align="center">

# MediMind

**Explore health predictions, track measurements, and ask questions about your reports.**

[Open MediMind](https://medimind-three.vercel.app/) · [Try a sample](#try-it-without-an-account) · [Run locally](#run-locally-with-docker) · [Model service](https://huggingface.co/spaces/Sudhanshu4/medimind-ai-engine)

[![MediMind homepage with the Explore predictors button](docs/screenshots/home.jpg)](https://medimind-three.vercel.app/)

</div>

I built MediMind around a question I kept coming back to. **What do you do after you get a prediction?** You might want to check the numbers behind it, compare them with an earlier report, or find out what a medical term means. MediMind brings those steps together in one dashboard.

> [!NOTE]
> MediMind is an educational project. A prediction cannot confirm or rule out a condition. Use sample data to explore the app and consult a qualified clinician for medical decisions.

## Inside MediMind

| Scan a report | Follow a trend |
| --- | --- |
| [![Report scanner showing glucose and BMI extracted from a sample PDF](docs/screenshots/scanner.jpg)](docs/screenshots/scanner.jpg) | [![Dark mode dashboard showing six days of sample glucose readings](docs/screenshots/trends.jpg)](docs/screenshots/trends.jpg) |
| Check extracted values and units before saving a reading. | Compare readings over time and switch between measurements. |

*These screenshots use sample data. Select either image to see it at full size.*

## Try it without an account

1. Open the [live app](https://medimind-three.vercel.app/) and choose **Log in as guest**.
2. Download the [sample diabetes report](Frontend/public/ReportTemplate/Diabetes/Diabetes_Suffering.pdf). Open the diabetes predictor, import the PDF, and check the values before submitting.
3. Download the prediction as a PDF. Open **Dashboard → Health → Scan report** to try extracting measurements from the original sample.
4. Review the extracted values, units, and date before saving. Open **Trends** to see the reading, or preview the sample chart to see how several readings look over time.

Guest sessions last one hour. Refreshing the page or logging out clears guest history.

## Prediction tools

[![MediMind predictor selection with heart disease, diabetes, lung cancer, and breast cancer options](docs/screenshots/predictors.jpg)](https://medimind-three.vercel.app/predictors)

| Predictor | Input | Examples |
| --- | --- | --- |
| Heart disease | 13 clinical measurements entered manually or imported from a PDF | [Heart reports](Frontend/public/ReportTemplate/Heart) |
| Diabetes | 8 values including glucose, blood pressure, BMI, and age | [Diabetes reports](Frontend/public/ReportTemplate/Diabetes) |
| Lung cancer | A lung CT image | [Lung images](Frontend/public/ReportTemplate/Lung) |
| Breast cancer | A breast tissue histopathology image | [Breast images](Frontend/public/ReportTemplate/Breast) |

Extract the image ZIP files before uploading an individual image. Each image model expects a specific type of scan or tissue image.

**What changes a result?** The comparison tool reruns the model after you change one input or mask part of an image. You can see whether the output changes without adding another entry to your prediction history. This is an experimental sensitivity check. It does not establish a medical cause or provide a clinically validated explanation.

## The Health dashboard

- **Profile and trends** — Record age, height, weight, allergies, conditions, and medications. Track glucose, blood pressure, BMI, weight, and pulse over time.
- **Report scanner** — Extract measurements from English PDFs, scans, and photos in your browser. The scanner accepts files up to 12 MB and reads the first five PDF pages. Always check decimal points, units, and dates.
- **Medicine reminders** — Set a daily time or export a recurring calendar event. In-app reminders depend on the app staying open and active.
- **Nearby care** — Choose a hospital, specialist, or pharmacy and enter a neighbourhood to open a Google Maps search.
- **Mobile access** — Switch to dark mode or install MediMind from a supported browser. Predictions and AI replies still need an internet connection.

## MediBot and privacy

MediBot answers health questions in English, Hindi, and Hinglish. Try asking *“What does HbA1c measure?”* or *“Blood pressure ke dono numbers ka kya matlab hai?”*

Memory and profile sharing are separate choices. Memory lets MediBot reuse recent messages. Turning it off clears saved chat. Profile sharing lets it use your health details for the current chat and resets when you close the chat.

| Action | Where the data goes |
| --- | --- |
| Save a profile, readings, reminders, or chat memory | Browser storage for the signed-in account on that device. These details do not automatically sync across devices. |
| Scan a report in the Health dashboard | PDF.js and Tesseract.js process the file in the browser. |
| Import a PDF in a predictor | The backend extracts the form values using Python. |
| Run a prediction | The API forwards the model inputs to Hugging Face. Signed-in prediction history is stored in MongoDB. |
| Ask MediBot a question | The API sends the question to Gemini, along with any recent messages or health context you opted to share. |

Use a private device for saved health details. Leave names, contact information, and patient identifiers out of uploads and chat messages.

## Architecture

The React frontend runs on Vercel. It calls the Express API on Render for authentication, history, PDF imports, predictions, and chat.

```text
React + Vite
    │
    └── Node.js + Express
        ├── MongoDB        Accounts and prediction history
        ├── Python         Predictor PDF imports
        ├── Hugging Face   Inference for all four predictors
        └── Gemini         MediBot replies and response review
```

The trained models are hosted separately on [Sudhanshu4/medimind-ai-engine](https://huggingface.co/spaces/Sudhanshu4/medimind-ai-engine) because the model files are large. You can run the web app and API locally without downloading the weights. The default Docker setup still sends prediction requests to the hosted Space.

## Run locally with Docker

Install Git, Node.js 22, and Docker with Compose v2. On Windows, use Docker Desktop in Linux container mode.

```sh
git clone https://github.com/Sudhanshukunwar/Medimind.git
cd Medimind
```

Generate two temporary signing secrets in the same terminal you will use to start Docker. To enable MediBot, also set the optional `GEMINI_API_KEY` environment variable before starting the stack. Keep secrets out of Git.

**PowerShell**

```powershell
$env:ACCESS_TOKEN_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
$env:REFRESH_TOKEN_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

**macOS or Linux**

```sh
export ACCESS_TOKEN_SECRET="$(node -p "require('node:crypto').randomBytes(32).toString('hex')")"
export REFRESH_TOKEN_SECRET="$(node -p "require('node:crypto').randomBytes(32).toString('hex')")"
```

Start the web app, API, and local MongoDB instance from the repository root.

```sh
docker compose up --build --wait
```

Open [localhost:8080](http://localhost:8080). Run `docker compose down` to stop the stack. The database volume keeps local accounts and history. Generating new signing secrets invalidates previous sessions.

## Testing and deployment

Run the automated tests from the repository root.

```sh
node --test tests/*.test.mjs
```

The [test suite](tests) covers medical input handling, lung prediction responses, chat safeguards, and Health dashboard logic. These checks verify software behaviour. They do not measure clinical accuracy.

[GitHub Actions](https://github.com/Sudhanshukunwar/Medimind/actions) builds the Docker stack and checks guest sessions, routes, and PDF imports. On pushes to `main`, the workflow publishes the web and API images to GitHub Container Registry with the commit SHA as the tag.

Vercel and Render deploy independently through their Git integrations. Updating this repository leaves the Hugging Face models unchanged. See [CONTAINERS.md](CONTAINERS.md) for details.

[Back to top](#medimind)
