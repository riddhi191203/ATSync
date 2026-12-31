/** What a reader of the portfolio would not find for a project. */
export const missingFrom = (project) => [
    !project.description && !project.summary && "a description",
    !project.language && !project.topics?.length && "a language or topics",
    !project.homepage && "a live link"
].filter(Boolean)
