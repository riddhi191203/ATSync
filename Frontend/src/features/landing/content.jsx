import { Bar, Chips, Rows, row } from "./demos"

export const features = [
    {
        title: "AI resume analysis", wide: true,
        text: "Paste a job description and get the requirements checked against your resume, line by line.",
        demo: <Rows items={[ [ "React: “built the booking app in React”", "shown" ], [ "Docker", "not found" ] ]} />,
    },
    {
        title: "Match score", text: "A score with its parts shown, so you can check how it was worked out.",
        demo: <><p className="mb-2 text-3xl font-semibold">74%</p><Bar value={74} /></>,
    },
    { title: "Skill gap detection", text: "What the role asks for that your resume does not show.", demo: <Chips items={[ "Docker · high", "CI/CD · medium", "Testing · medium" ]} /> },
    { title: "Preparation roadmap", text: "A day-by-day plan you can tick off.", demo: <Rows items={[ [ "Day 1: Containers", "done" ], [ "Day 2: Pipelines", "next" ] ]} /> },
    { title: "Remote job discovery", text: "Search remote roles listed by Himalayas and save them.", demo: <Rows items={[ [ "Frontend Developer", "Remote" ], [ "Data Engineer", "Remote" ] ]} /> },
    { title: "Application tracking", wide: true, text: "Stages, notes and follow-up dates, as a list or a board.", demo: <Chips items={[ "Saved 3", "Applied 5", "Interview 2", "Offer 1" ]} /> },
    { title: "Interview practice", text: "Type answers and get feedback against a scoring guide you can read.", demo: <Rows items={[ [ "Question 1 of 5", "assessed" ] ]} /> },
    { title: "AI Career Copilot", text: "Ask about your job search. It answers from your own records.", demo: <p className={row}>Which applications need a follow-up?</p> },
    { title: "GitHub portfolio", text: "Feature your public repositories and say what you did on each.", demo: <Rows items={[ [ "booking-site", "★ Featured" ] ]} /> },
]

export const steps = [
    { title: "Upload your resume and pick a role", text: "A PDF up to 5 MB, or a short summary, plus the job description." },
    { title: "See your score, strengths and gaps", text: "Each requirement shows whether your resume proves it." },
    { title: "Follow the plan and track applications", text: "Study in order, practise the questions and note where you applied." },
]

export const uses = [
    { title: "Applying for your first role", text: "Find out what a posting really asks for before you send anything." },
    { title: "Changing direction", text: "See which of your skills carry over and which to learn next." },
    { title: "Applying widely", text: "Keep every application, follow-up and resume version in one place." },
]

export const privacy = [
    { title: "Resume files are not kept", text: "The text of your PDF is saved to your account. The file itself is not." },
    { title: "AI processing", text: "Analysis, suggestions, practice feedback and Copilot answers send your text to Google’s Gemini." },
    { title: "Copilot redaction", text: "Email addresses and phone numbers are removed before a Copilot question is sent. Names and addresses in resume text are not." },
    { title: "You can delete it", text: "Delete single reports and resumes, or your whole account and what is saved in it." },
]

export const faqs = [
    [ "Is the match score what an employer’s system will see?", "No. It measures which of the job’s requirements your resume or summary shows, plus a few resume basics. It is not any employer’s ATS score and does not promise an interview or a job." ],
    [ "Can the AI be wrong?", "Yes. It picks the requirements and quotes, writes questions and rates answers, and it can miss or misjudge things. Check what matters before you act on it." ],
    [ "Will it invent experience for my tailored resume?", "It is told not to, but read the PDF before you send it." ],
    [ "Does ATSync check the job listings?", "No. Listings come from Himalayas and you apply on their site." ],
    [ "What do I need to start?", "An account, and either a text-based PDF resume or a short summary about yourself." ],
]
