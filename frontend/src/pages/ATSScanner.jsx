import React, { useState, useEffect } from 'react';
import API from '../services/api.js';
import { 
  FileCheck, Sparkles, AlertCircle, CheckCircle, HelpCircle, 
  RefreshCw, Star, Info, Link, FileText, ChevronRight, Terminal, 
  ArrowRight, Award, GraduationCap, Code2, Cpu
} from 'lucide-react';

const skillCategories = {
  Programming: {
    Python: /\bpython\b/i,
    Java: /\bjava\b/i, // Standard word boundary avoids matching JavaScript
    C: /\b(c)\b/i,
    'C++': /\bc\+\+/i,
    JavaScript: /\b(javascript|js)\b/i
  },
  Web: {
    HTML: /\b(html|html5)\b/i,
    CSS: /\b(css|css3)\b/i,
    React: /\b(react|reactjs)\b/i,
    'Node.js': /\b(node\.js|nodejs|node)\b/i,
    'Express.js': /\b(express\.js|expressjs|express)\b/i
  },
  Database: {
    MongoDB: /\b(mongodb|mongo)\b/i,
    MySQL: /\b(mysql)\b/i,
    PostgreSQL: /\b(postgresql|postgres)\b/i
  },
  'AI/ML': {
    'Machine Learning': /\b(machine learning|ml)\b/i,
    'Deep Learning': /\b(deep learning|dl)\b/i,
    TensorFlow: /\b(tensorflow|tf)\b/i,
    'Scikit-learn': /\b(scikit-learn|sklearn)\b/i
  },
  Tools: {
    Git: /\b(git)\b/i,
    GitHub: /\b(github)\b/i,
    Docker: /\b(docker)\b/i,
    'VS Code': /\b(vs code|vscode|visual studio code)\b/i
  },
  Cloud: {
    AWS: /\b(aws|amazon web services)\b/i,
    Azure: /\b(azure|microsoft azure)\b/i,
    GCP: /\b(gcp|google cloud|google cloud platform)\b/i
  }
};

const sampleFullStackResume = `SHARVANI KARANAM
sharvani@gmail.com | Bangalore, India

EDUCATION
Bachelor of Technology in Computer Science and Engineering
CGPA: 9.2 / 10

TECHNICAL SKILLS
- Programming Languages: JavaScript, Python, Java, C++
- Web Technologies: HTML, CSS, React, Node.js, Express.js
- Databases: MongoDB, MySQL
- Tools & Cloud Platforms: Git, GitHub, Docker, AWS

EXPERIENCE
Software Engineering Intern | TechCorp (January 2026 - Present)
- Developed and deployed high-performance web applications using React and Node.js.
- Deployed microservices to AWS cloud environments, improving load times by 30%.
- Participated in weekly agile code reviews.

PROJECTS
1. Smart Placement Tracker - Complete capstone portal built using the MERN stack.
2. E-Commerce Platform - Integrated MySQL database with Express.js server and React frontend under Docker container.

CERTIFICATIONS
- AWS Certified Cloud Practitioner
- Certified Scrum Developer

ACHIEVEMENTS
- Clean Sweep Hackathon 2025: 1st Place out of 100 teams.
- CodeChef 4-star coder status.`;

const sampleMLResume = `ROHAN SHARMA
rohan@university.edu | Pune, India

EDUCATION
Bachelor of Technology in Information Technology
CGPA: 8.5 / 10

TECHNICAL SKILLS
- Languages: Python, C, Java
- AI/ML Frameworks: Machine Learning, Deep Learning, TensorFlow, Scikit-learn
- Web & Storage: HTML, CSS, PostgreSQL
- Tools: Git, GitHub, VS Code

PROJECTS
1. Neural Network Image Classification System - Developed neural networks using TensorFlow and Scikit-learn.
2. Portfolio Website - Designed a fully responsive portfolio using HTML and CSS.

CERTIFICATIONS
- Machine Learning Specialization (Coursera)

ACHIEVEMENTS
- Dean's List for Academic Excellence: 2024, 2025.`;

export const ATSScanner = () => {
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({ hasResumeLink: false, originalAtsScore: 0 });
  const [resumeText, setResumeText] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [activeTab, setActiveTab] = useState('skills'); // 'skills' or 'structure' or 'suggestions'
  const [error, setError] = useState('');

  const fetchProfileBaseline = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await API.get('/student/ats-match');
      setProfileData({
        hasResumeLink: response.data.hasResumeLink,
        originalAtsScore: response.data.atsScore
      });
    } catch (err) {
      console.error('Failed to pre-fetch baseline portfolio metrics.', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileBaseline();
  }, []);

  const handleScan = (e) => {
    if (e) e.preventDefault();
    if (!resumeText.trim()) {
      alert('Please paste some resume text first!');
      return;
    }

    const matchedSkillsList = [];
    const missingSkillsList = [];
    const categorizedMatches = {};

    Object.entries(skillCategories).forEach(([category, skills]) => {
      categorizedMatches[category] = [];
      Object.entries(skills).forEach(([skillName, regex]) => {
        let matched = false;
        if (skillName === 'C') {
          matched = /(?:^|[\s,.\/;])C(?:[\s,.\/;]|$)/.test(resumeText) || /(?:^|[\s,.\/;])c(?:[\s,.\/;]|$)/.test(resumeText);
        } else {
          matched = regex.test(resumeText);
        }

        if (matched) {
          matchedSkillsList.push(skillName);
          categorizedMatches[category].push(skillName);
        } else {
          missingSkillsList.push(skillName);
        }
      });
    });

    const sectionPatterns = {
      Education: /\b(education|academic|academics|university|college|degree)\b/i,
      Skills: /\b(skills|technical skills|expertise|technologies|proficiencies)\b/i,
      Projects: /\b(projects|academic projects|personal projects)\b/i,
      Internship: /\b(internship|internships|intern)\b/i,
      Experience: /\b(experience|work experience|professional experience|employment history)\b/i,
      Certifications: /\b(certifications|certification|certificates|certified|courses)\b/i,
      Achievements: /\b(achievements|awards|accomplishments|extracurriculars)\b/i
    };

    const detectedSections = [];
    const missingSections = [];

    Object.entries(sectionPatterns).forEach(([section, regex]) => {
      if (regex.test(resumeText)) {
        detectedSections.push(section);
      } else {
        missingSections.push(section);
      }
    });

    // Score computations based on custom requirements:
    // Skills Match = max 40 (we check portion of skills found. 10+ matches give full 40 points)
    const skillsScore = Math.min(40, Math.round((matchedSkillsList.length / 10) * 40));

    // Projects = max 20
    const hasProjects = sectionPatterns.Projects.test(resumeText);
    const projectsScore = hasProjects ? 20 : 0;

    // Internship/Experience = max 15
    const hasExpOrIntern = sectionPatterns.Experience.test(resumeText) || sectionPatterns.Internship.test(resumeText);
    const experienceScore = hasExpOrIntern ? 15 : 0;

    // Certifications = max 10
    const hasCertifications = sectionPatterns.Certifications.test(resumeText);
    const certificationsScore = hasCertifications ? 10 : 0;

    // Resume Structure = max 15 (proportion of detected sections)
    const structureScore = Math.round((detectedSections.length / 7) * 15);

    const rawTotalScore = skillsScore + projectsScore + experienceScore + certificationsScore + structureScore;
    
    // Drive link booster
    const finalScore = profileData.hasResumeLink ? Math.min(100, rawTotalScore + 5) : rawTotalScore;

    // Generate actionable advice
    const suggestions = [];
    if (missingSections.length > 0) {
      suggestions.push(`Structure Alert: Add explicit Markdown or plain text headings for these missing sections: ${missingSections.join(', ')}.`);
    }
    if (!hasProjects) {
      suggestions.push(`Optimization Tip: Create a dedicated 'Projects' section detailing your capstone projects with GitHub links to unlock 20 premium structural points.`);
    }
    if (!hasExpOrIntern) {
      suggestions.push(`Work Experience Block: Mention your previous internships or technical freelancer experience to claim the 15% experience credit.`);
    }
    if (!hasCertifications) {
      suggestions.push(`Credentials Boost: Create a 'Certifications' block containing your platforms achievements (e.g. AWS, Coursera, NPTEL) to earn 10 points.`);
    }
    if (matchedSkillsList.length < 8) {
      suggestions.push(`Skills Matrix Match is low (${matchedSkillsList.length}/24 keys found). Keyword density could be enhanced by listing languages or platforms like Node.js, Express.js, MongoDB inside your technical section.`);
    }

    setScanResult({
      atsScore: finalScore,
      matchedSkills: matchedSkillsList,
      missingSkills: missingSkillsList,
      detectedSections,
      missingSections,
      skillsScore,
      projectsScore,
      experienceScore,
      certificationsScore,
      structureScore,
      suggestions,
      categorizedMatches
    });
  };

  const loadSample = (sampleType) => {
    if (sampleType === 'fullstack') {
      setResumeText(sampleFullStackResume);
    } else {
      setResumeText(sampleMLResume);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  const getScoreRingColor = (score) => {
    if (score >= 80) return 'border-emerald-500';
    if (score >= 50) return 'border-amber-500';
    return 'border-rose-500';
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-2" id="ats-scanner-page">
      {/* Page Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <FileCheck className="h-6 w-6 text-indigo-600" />
            <span>Capstone ATS Resume Alignment Scanner</span>
          </h1>
          <p className="text-sm text-slate-500">
            Audit your resume structure and MERN skill highlights against standard placement drive expectations immediately.
          </p>
        </div>
        
        {/* Dossier status indicator */}
        <div className="flex items-center space-x-2.5 bg-slate-100 border border-slate-200/85 px-4.5 py-2.5 rounded-xl shrink-0">
          <Terminal className="h-4.5 w-4.5 text-slate-500" />
          <div className="text-xs">
            <span className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">Dossier Drive Resume Url</span>
            <span className="font-bold text-slate-700 flex items-center space-x-1 mt-0.5">
              {profileData.hasResumeLink ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block"></span>
                  <span className="text-emerald-700">Google Drive Linked (+5 Booster Checked)</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-indigo-500 inline-block"></span>
                  <span className="text-indigo-600">No URL saved. Update profile for bonus.</span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Pane - Paste Area (Col span 5) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Paste Resume Content</h2>
            <div className="flex items-center space-x-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase mr-1">Load Demos:</span>
              <button
                onClick={() => loadSample('fullstack')}
                className="text-[10px] font-bold px-2 py-1 border border-indigo-100 hover:border-indigo-400 text-indigo-600 bg-indigo-50 hover:bg-white rounded-md cursor-pointer transition-colors"
                title="Inserts custom high-match MERN stack resume sample"
              >
                MERN Stack
              </button>
              <button
                onClick={() => loadSample('ml')}
                className="text-[10px] font-bold px-2 py-1 border border-amber-100 hover:border-amber-400 text-amber-600 bg-amber-50 hover:bg-white rounded-md cursor-pointer transition-colors"
                title="Inserts custom typical Python ML focus resume sample"
              >
                Python/ML
              </button>
            </div>
          </div>

          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your raw text resume contents here. Ensure it has headings like 'Education', 'Skills', 'Projects' and lists technical tags..."
            className="w-full h-96 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors resize-none leading-relaxed"
          ></textarea>

          <button
            onClick={handleScan}
            id="run-scanner-btn"
            className="w-full py-3 bg-indigo-600 hover:bg-slate-900 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-indigo-600/10 cursor-pointer flex items-center justify-center space-x-2"
          >
            <Sparkles className="h-4.5 w-4.5" />
            <span>Generate ATS Compliance Diagnosis</span>
          </button>
        </div>

        {/* Right Pane - Analysis Results (Col span 7) */}
        <div className="lg:col-span-7">
          {!scanResult ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center h-full flex flex-col items-center justify-center space-y-4">
              <FileText className="h-14 w-14 text-slate-300 animate-pulse" />
              <div className="max-w-md">
                <h3 className="text-base font-bold text-slate-800">Awaiting Resume Verification</h3>
                <p className="text-xs text-slate-500 mt-1 lines">
                  Paste complete text contents of your resume on the left pane of this drive screening portal, or load one of our capstone engineering samples to trigger the local keyword matrix parser.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Score Overview and breakdown cards */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                
                {/* Score gauge */}
                <div className="sm:col-span-4 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-slate-100 pb-5 sm:pb-0 sm:pr-5">
                  <div className={`w-28 h-28 rounded-full border-8 ${getScoreRingColor(scanResult.atsScore)} flex flex-col items-center justify-center relative bg-slate-50`}>
                    <span className="text-3xl font-extrabold text-slate-800 font-sans">{scanResult.atsScore}</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">ATS Score</span>
                  </div>
                  <div className={`w-full mt-4 text-center px-2 py-1.5 border rounded-xl font-bold text-[10px] ${getScoreColor(scanResult.atsScore)}`}>
                    {scanResult.atsScore >= 80 ? 'Highly Suitable Fit' : scanResult.atsScore >= 50 ? 'Moderate Matrix Fit' : 'Structure Correction Needed'}
                  </div>
                </div>

                {/* Score Contributors */}
                <div className="sm:col-span-8 space-y-3 pl-0 sm:pl-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Placement Metric Breakdown</h3>
                  
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between items-center text-xs font-semibold mb-1">
                        <span className="text-slate-500">Skills Matching Density (Prerequisite target)</span>
                        <span className="text-indigo-600 font-bold">{scanResult.skillsScore} / 40</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${(scanResult.skillsScore / 40) * 100}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center text-xs font-semibold mb-1">
                        <span className="text-slate-500">Dedicated Projects Segment</span>
                        <span className="text-emerald-600 font-bold">{scanResult.projectsScore} / 20</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(scanResult.projectsScore / 20) * 100}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center text-xs font-semibold mb-1">
                        <span className="text-slate-500">Professional/Internship Milestones</span>
                        <span className="text-teal-600 font-bold">{scanResult.experienceScore} / 15</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-teal-500 h-full rounded-full" style={{ width: `${(scanResult.experienceScore / 15) * 100}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center text-xs font-semibold mb-1">
                        <span className="text-slate-500">Certifications Verification</span>
                        <span className="text-amber-600 font-semibold">{scanResult.certificationsScore} / 10</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: `${(scanResult.certificationsScore / 10) * 100}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center text-xs font-semibold mb-1">
                        <span className="text-slate-500">Document Structural Integrity</span>
                        <span className="text-slate-700 font-semibold">{scanResult.structureScore} / 15</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-slate-700 h-full rounded-full" style={{ width: `${(scanResult.structureScore / 15) * 100}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Verified Result tabs */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                <div className="flex border-b border-slate-100 text-xs font-bold uppercase tracking-wider bg-slate-50">
                  <button
                    onClick={() => setActiveTab('skills')}
                    className={`flex-1 py-3 text-center border-b-2 transition-colors cursor-pointer ${activeTab === 'skills' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                  >
                    Skills Analyzed ({scanResult.matchedSkills.length} matches)
                  </button>
                  <button
                    onClick={() => setActiveTab('structure')}
                    className={`flex-1 py-3 text-center border-b-2 transition-colors cursor-pointer ${activeTab === 'structure' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                  >
                    Structure Integrity ({scanResult.detectedSections.length} sections)
                  </button>
                  <button
                    onClick={() => setActiveTab('suggestions')}
                    className={`flex-1 py-3 text-center border-b-2 transition-colors cursor-pointer ${activeTab === 'suggestions' ? 'border-indigo-600 text-indigo-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                  >
                    Actionable Insights ({scanResult.suggestions.length})
                  </button>
                </div>

                <div className="p-6">
                  {activeTab === 'skills' && (
                    <div className="space-y-6">
                      <p className="text-xs text-slate-400">
                        Heuristic analysis categorized skillsets matched from standard placement prerequisites drive:
                      </p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(skillCategories).map(([category, items]) => {
                          const categoryMatched = scanResult.categorizedMatches[category] || [];
                          const categoryList = Object.keys(items);
                          
                          return (
                            <div key={category} className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-2.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{category} Series</span>
                              
                              <div className="flex flex-wrap gap-1">
                                {categoryList.map(skill => {
                                  const isMatched = categoryMatched.includes(skill);
                                  return (
                                    <span 
                                      key={skill}
                                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                                        isMatched 
                                          ? 'bg-emerald-50 text-emerald-800 border-emerald-150' 
                                          : 'bg-slate-100 text-slate-400 border-slate-200 line-through decoration-slate-300'
                                      }`}
                                    >
                                      {skill}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {activeTab === 'structure' && (
                    <div className="space-y-4">
                      <p className="text-xs text-slate-400">
                        Institutional placement resumes should feature explicit structural sections to guarantee recruiters can parser your metrics correctly:
                      </p>
                      
                      <div className="divide-y divide-slate-100 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                        {[
                          { title: 'Education Timeline', keyword: 'Education', points: '15/7 each contribution' },
                          { title: 'Detailed Skills Stack', keyword: 'Skills', points: 'Prerequisite verification core' },
                          { title: 'Portfolio Projects Block', keyword: 'Projects', points: '20%' },
                          { title: 'Internship Milestones', keyword: 'Internship', points: 'Experience weight' },
                          { title: 'Work Experience Summary', keyword: 'Experience', points: 'Experience weight' },
                          { title: 'Certified Credentials', keyword: 'Certifications', points: '10%' },
                          { title: 'Academic Achievements', keyword: 'Achievements', points: 'Profile highlights validation' }
                        ].map((sectionMeta) => {
                          const isDetected = scanResult.detectedSections.includes(sectionMeta.keyword);
                          return (
                            <div key={sectionMeta.title} className="flex items-center justify-between p-3.5 text-xs transition-colors">
                              <div className="flex items-center space-x-2.5">
                                {isDetected ? (
                                  <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                                ) : (
                                  <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                                )}
                                <span className="font-bold text-slate-700">{sectionMeta.title}</span>
                              </div>
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                isDetected ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                              }`}>
                                {isDetected ? 'Detected' : 'Missing heading'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {activeTab === 'suggestions' && (
                    <div className="space-y-4">
                      <p className="text-xs text-slate-400">
                        Follow these simple actions to instantly optimize your student profile score of compliance for campus placement drives:
                      </p>

                      {scanResult.suggestions.length === 0 ? (
                        <div className="p-4 bg-emerald-50 border border-emerald-150 rounded-xl text-xs flex items-center space-x-2.5 text-emerald-800">
                          <CheckCircle className="h-5 w-5 text-emerald-500" />
                          <span className="font-semibold">Congratulations! Your resume structure exhibits zero gaps.</span>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {scanResult.suggestions.map((suggestion, index) => (
                            <div key={index} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs flex items-start space-x-2.5 text-indigo-900">
                              <ChevronRight className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                              <span className="font-semibold leading-relaxed">{suggestion}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ATSScanner;
