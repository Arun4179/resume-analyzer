const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const path = require('path');

const COMMON_SKILLS = [
  'JavaScript', 'TypeScript', 'React.js', 'React', 'Node.js', 'Express.js', 'Express',
  'Python', 'Django', 'Flask', 'FastAPI', 'Java', 'Spring Boot', 'C++', 'C#', '.NET',
  'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'GraphQL', 'REST APIs', 'HTML5',
  'CSS3', 'Tailwind CSS', 'Bootstrap', 'Git', 'GitHub', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'GCP', 'DevOps', 'CI/CD', 'Jenkins', 'Terraform', 'Linux',
  'PyTorch', 'TensorFlow', 'Scikit-Learn', 'Pandas', 'NumPy', 'RAG', 'OpenAI API',
  'LangChain', 'FAISS', 'NLP', 'Computer Vision', 'Microservices', 'System Design'
];

async function extractTextFromFile(filePath, mimeType) {
  const ext = path.extname(filePath).toLowerCase();

  try {
    if (ext === '.pdf' || mimeType === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text || '';
    } else if (ext === '.docx' || mimeType.includes('officedocument')) {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value || '';
    } else {
      // Plain text fallback
      return fs.readFileSync(filePath, 'utf8');
    }
  } catch (err) {
    console.error('[PDF Parser Error]', err);
    throw new Error(`Failed to extract text from resume: ${err.message}`);
  }
}

function parseResumeDetails(rawText) {
  const text = rawText || '';
  
  // 1. Extract Skills matching dictionary
  const foundSkills = new Set();
  COMMON_SKILLS.forEach(skill => {
    const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) {
      foundSkills.add(skill);
    }
  });

  // 2. Extract Education sections
  const eduKeywords = ['education', 'degree', 'bachelor', 'master', 'phd', 'university', 'college', 'b.s.', 'm.s.', 'b.a.'];
  const eduLines = [];
  const lines = text.split('\n');
  lines.forEach(line => {
    if (eduKeywords.some(kw => line.toLowerCase().includes(kw))) {
      const cleanLine = line.trim();
      if (cleanLine.length > 5 && cleanLine.length < 200) {
        eduLines.push(cleanLine);
      }
    }
  });

  // 3. Extract Experience lines
  const expKeywords = ['experience', 'developer', 'engineer', 'manager', 'lead', 'architect', 'intern', 'analyst', 'specialist'];
  const expLines = [];
  lines.forEach(line => {
    if (expKeywords.some(kw => line.toLowerCase().includes(kw))) {
      const cleanLine = line.trim();
      if (cleanLine.length > 5 && cleanLine.length < 200) {
        expLines.push(cleanLine);
      }
    }
  });

  // 4. Extract Projects & Certifications
  const projLines = lines.filter(l => l.toLowerCase().includes('project') || l.toLowerCase().includes('application')).slice(0, 5);
  const certLines = lines.filter(l => l.toLowerCase().includes('certif') || l.toLowerCase().includes('aws') || l.toLowerCase().includes('meta')).slice(0, 5);

  return {
    skills: Array.from(foundSkills),
    education: eduLines.slice(0, 5),
    experience: expLines.slice(0, 8),
    projects: projLines,
    certifications: certLines
  };
}

module.exports = {
  extractTextFromFile,
  parseResumeDetails
};
