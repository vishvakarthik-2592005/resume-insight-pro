/**
 * Skill dictionary.
 *
 * Every skill has a canonical `name`, a `category`, and a list of `aliases`
 * (lower-case spellings that may appear in a resume or job description).
 * Adding a new skill is as simple as appending an entry to this array —
 * nothing else in the analyzer needs to change.
 */

export type SkillCategory =
  | "Programming"
  | "Web"
  | "Cloud"
  | "DevOps"
  | "Databases"
  | "Data & AI"
  | "Tools & Practices";

export interface Skill {
  name: string;
  category: SkillCategory;
  aliases: string[];
}

export const SKILL_DICTIONARY: Skill[] = [
  // Programming languages
  { name: "Python", category: "Programming", aliases: ["python", "python3"] },
  { name: "Java", category: "Programming", aliases: ["java"] },
  { name: "C", category: "Programming", aliases: ["c language", "c programming"] },
  { name: "C++", category: "Programming", aliases: ["c++", "cpp"] },
  { name: "C#", category: "Programming", aliases: ["c#", "csharp"] },
  { name: "JavaScript", category: "Programming", aliases: ["javascript", "js", "es6"] },
  { name: "TypeScript", category: "Programming", aliases: ["typescript", "ts"] },
  { name: "Go", category: "Programming", aliases: ["golang"] },
  { name: "PHP", category: "Programming", aliases: ["php"] },
  { name: "Ruby", category: "Programming", aliases: ["ruby"] },
  { name: "Kotlin", category: "Programming", aliases: ["kotlin"] },
  { name: "Swift", category: "Programming", aliases: ["swift"] },
  { name: "R", category: "Programming", aliases: ["r programming", "r language"] },
  { name: "Shell Scripting", category: "Programming", aliases: ["bash", "shell scripting", "shell script"] },

  // Web
  { name: "HTML", category: "Web", aliases: ["html", "html5"] },
  { name: "CSS", category: "Web", aliases: ["css", "css3"] },
  { name: "Bootstrap", category: "Web", aliases: ["bootstrap"] },
  { name: "Tailwind CSS", category: "Web", aliases: ["tailwind", "tailwind css"] },
  { name: "React", category: "Web", aliases: ["react", "react.js", "reactjs"] },
  { name: "Angular", category: "Web", aliases: ["angular", "angularjs"] },
  { name: "Vue.js", category: "Web", aliases: ["vue", "vue.js", "vuejs"] },
  { name: "Node.js", category: "Web", aliases: ["node", "node.js", "nodejs"] },
  { name: "Express.js", category: "Web", aliases: ["express", "express.js", "expressjs"] },
  { name: "Flask", category: "Web", aliases: ["flask"] },
  { name: "Django", category: "Web", aliases: ["django"] },
  { name: "Spring Boot", category: "Web", aliases: ["spring", "spring boot"] },
  { name: "REST API", category: "Web", aliases: ["rest api", "restful", "rest apis", "rest"] },
  { name: "GraphQL", category: "Web", aliases: ["graphql"] },
  { name: "jQuery", category: "Web", aliases: ["jquery"] },

  // Cloud
  { name: "AWS", category: "Cloud", aliases: ["aws", "amazon web services"] },
  { name: "Azure", category: "Cloud", aliases: ["azure", "microsoft azure"] },
  { name: "GCP", category: "Cloud", aliases: ["gcp", "google cloud", "google cloud platform"] },
  { name: "EC2", category: "Cloud", aliases: ["ec2"] },
  { name: "S3", category: "Cloud", aliases: ["s3"] },
  { name: "IAM", category: "Cloud", aliases: ["iam"] },
  { name: "Lambda", category: "Cloud", aliases: ["aws lambda", "lambda functions"] },
  { name: "Cloud Computing", category: "Cloud", aliases: ["cloud computing"] },

  // DevOps
  { name: "Docker", category: "DevOps", aliases: ["docker", "containerization"] },
  { name: "Kubernetes", category: "DevOps", aliases: ["kubernetes", "k8s"] },
  { name: "Jenkins", category: "DevOps", aliases: ["jenkins"] },
  { name: "GitHub Actions", category: "DevOps", aliases: ["github actions"] },
  { name: "Terraform", category: "DevOps", aliases: ["terraform"] },
  { name: "Ansible", category: "DevOps", aliases: ["ansible"] },
  { name: "CI/CD", category: "DevOps", aliases: ["ci/cd", "ci cd", "continuous integration", "continuous deployment"] },
  { name: "Linux", category: "DevOps", aliases: ["linux", "ubuntu"] },
  { name: "Nginx", category: "DevOps", aliases: ["nginx"] },

  // Databases
  { name: "SQL", category: "Databases", aliases: ["sql"] },
  { name: "MySQL", category: "Databases", aliases: ["mysql"] },
  { name: "PostgreSQL", category: "Databases", aliases: ["postgresql", "postgres"] },
  { name: "MongoDB", category: "Databases", aliases: ["mongodb", "mongo"] },
  { name: "SQLite", category: "Databases", aliases: ["sqlite"] },
  { name: "Redis", category: "Databases", aliases: ["redis"] },
  { name: "Oracle", category: "Databases", aliases: ["oracle db", "oracle database"] },
  { name: "Firebase", category: "Databases", aliases: ["firebase"] },

  // Data & AI
  { name: "Pandas", category: "Data & AI", aliases: ["pandas"] },
  { name: "NumPy", category: "Data & AI", aliases: ["numpy"] },
  { name: "Scikit-learn", category: "Data & AI", aliases: ["scikit-learn", "sklearn", "scikit learn"] },
  { name: "TensorFlow", category: "Data & AI", aliases: ["tensorflow"] },
  { name: "PyTorch", category: "Data & AI", aliases: ["pytorch"] },
  { name: "NLP", category: "Data & AI", aliases: ["nlp", "natural language processing"] },
  { name: "Machine Learning", category: "Data & AI", aliases: ["machine learning", "ml"] },
  { name: "Deep Learning", category: "Data & AI", aliases: ["deep learning"] },
  { name: "Data Analysis", category: "Data & AI", aliases: ["data analysis", "data analytics"] },
  { name: "Power BI", category: "Data & AI", aliases: ["power bi", "powerbi"] },
  { name: "Tableau", category: "Data & AI", aliases: ["tableau"] },
  { name: "Matplotlib", category: "Data & AI", aliases: ["matplotlib", "seaborn"] },
  { name: "OpenCV", category: "Data & AI", aliases: ["opencv", "computer vision"] },

  // Tools & practices
  { name: "Git", category: "Tools & Practices", aliases: ["git"] },
  { name: "GitHub", category: "Tools & Practices", aliases: ["github"] },
  { name: "Agile", category: "Tools & Practices", aliases: ["agile", "scrum"] },
  { name: "Jira", category: "Tools & Practices", aliases: ["jira"] },
  { name: "Unit Testing", category: "Tools & Practices", aliases: ["unit testing", "pytest", "junit", "jest"] },
  { name: "Data Structures", category: "Tools & Practices", aliases: ["data structures", "dsa"] },
  { name: "Algorithms", category: "Tools & Practices", aliases: ["algorithms"] },
  { name: "OOP", category: "Tools & Practices", aliases: ["oop", "object oriented programming", "object-oriented"] },
  { name: "Operating Systems", category: "Tools & Practices", aliases: ["operating systems"] },
  { name: "Computer Networks", category: "Tools & Practices", aliases: ["computer networks", "networking"] },
  { name: "Postman", category: "Tools & Practices", aliases: ["postman"] },
  { name: "Figma", category: "Tools & Practices", aliases: ["figma"] },
];
