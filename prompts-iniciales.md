# Herramientas utilizadas

-   Claude Code 2.0.13 con la extensión Claude para Visual Studio Code

# Prompt # 1

### Prompt:

I just cloned this repository. Analyze the project structure, main technologies, and purpose. Summarize what the code does and identify key components or entry points.

# Prompt # 2

### Prompt:

I’m working on implementing the “Add Candidate to the System” user story in this project @.

Create a plan and guide the implementation of this feature step by step, using the existing technologies (Node.js/Express for the backend, React for the frontend, and the database configured in the project).

Follow these stages:

1.  Database Layer:

    -   Design and implement the necessary database model(s) for managing candidates, including fields like first name, last name, email, phone number, address, education, work experience, and CV file path.
    -   Apply migrations or schema updates as needed.

2.  Backend Implementation:

    -   Create a RESTful API in Express with full CRUD endpoints for the Candidate entity:
    -   GET /candidates – retrieve all candidates
    -   GET /candidates/:id – retrieve a single candidate
    -   POST /candidates – add a new candidate
    -   PUT /candidates/:id – update candidate information
    -   DELETE /candidates/:id – remove a candidate
    -   Implement input validation, proper error handling, and best REST API practices.
    -   Ensure file upload functionality for CVs (PDF or DOCX).
    -   Secure candidate data appropriately.

3.  Frontend Implementation:
    -   On the main recruiter dashboard, display a table listing all candidates.
    -   Include a clear “Add Candidate” button that opens a form for entering candidate details and uploading a CV.
    -   Validate inputs and show appropriate success or error messages.
    -   Ensure the interface is intuitive, responsive, and compatible across browsers.

Finally, make sure all technical tasks and acceptance criteria from the user story are met. Provide clear explanations, implementation steps, and example code for each phase.

---


# Prompt # 3
### Prompt: