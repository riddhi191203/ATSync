// How a practice answer is scored. It is shown to the user before they answer, and
// the total is added up here: the AI only rates each line and says why.
const RUBRIC = {
    version: "answer-v1",
    maxPoints: 4,
    scale: [ "0 Not there", "1 Weak", "2 Partly", "3 Good", "4 Excellent" ],
    criteria: [
        { id: "relevance", label: "Answers the question", description: "Deals with what was asked, without drifting." },
        { id: "evidence", label: "Concrete example", description: "Says what you did, in a real situation, and what came of it." },
        { id: "structure", label: "Clear structure", description: "Easy to follow: the situation, your actions, then the result." },
        { id: "depth", label: "Sound and specific", description: "Accurate, with the detail that shows you understand it." }
    ]
}

const totalScore = (criteria) =>
    Math.round((criteria.reduce((sum, c) => sum + c.points, 0) / (RUBRIC.criteria.length * RUBRIC.maxPoints)) * 100)

module.exports = { RUBRIC, totalScore }
