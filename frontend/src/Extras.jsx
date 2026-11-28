                 import React, { useState, useEffect } from 'react';
import api from './api';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const fields = [
    'phone', 'location', 'education',
    'skills', 'experience', 'projects',
    'certifications', 'linkedin', 'github'
];

const extraFields = [
    'headline', 'summary', 'languages', 'portfolio'
];

const allFields = [...fields, ...extraFields];

const user = () =>
    JSON.parse(localStorage.getItem('user') || 'null');

const error = e =>
    e.response?.data?.message ||
    `Request failed (${e.response?.status || 'network'})`;

const labels = {
    phone: 'Phone Number',
    location: 'Location',
    education: 'Education',
    skills: 'Skills',
    experience: 'Work Experience',
    projects: 'Projects',
    certifications: 'Certifications',
    linkedin: 'LinkedIn',
    github: 'GitHub',
    summary: 'Professional Summary',
    headline: 'Professional Headline',
    languages: 'Languages',
    portfolio: 'Portfolio'
};

// PDF and DOCX extraction

async function extractResume(file) {
    const buffer = await file.arrayBuffer();
    const name = file.name.toLowerCase();

    if (name.endsWith('.pdf')) {
        const pdf = await pdfjsLib.getDocument({
            data: buffer
        }).promise;

        let text = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();

            text += content.items.map(item =>
                (item.str || '') +
                (item.hasEOL ? '\n' : ' ')
            ).join('') + '\n';
        }

        return text;
    }

    if (name.endsWith('.docx')) {
        const result = await mammoth.extractRawText({
            arrayBuffer: buffer
        });

        return result.value;
    }

    throw new Error('Please upload PDF or DOCX only');
}

// Resume section detection

function parseResume(text) {
    const headings = {
        'summary': 'summary',
        'profile': 'summary',
        'professional summary': 'summary',
        'profile summary': 'summary',
        'career objective': 'summary',
        'objective': 'summary',
        'about me': 'summary',
        'education': 'education',
        'academic qualifications': 'education',
        'academic background': 'education',
        'skills': 'skills',
        'technical skills': 'skills',
        'soft skills': 'skills',
        'key skills': 'skills',
        'core competencies': 'skills',
        'experience': 'experience',
        'work experience': 'experience',
        'professional experience': 'experience',
        'employment history': 'experience',
        'internship': 'experience',
        'internships': 'experience',
        'projects': 'projects',
        'academic projects': 'projects',
        'personal projects': 'projects',
        'certifications': 'certifications',
        'certificates': 'certifications',
        'courses': 'certifications',
        'achievements': 'certifications',
        'workshops': 'certifications',
        'languages': 'languages',
        'languages known': 'languages'
    };

    const result = {};
    let current = null;

    const lines = text.split(/\r?\n/);

    for (const rawLine of lines) {
        const line = rawLine.trim();

        if (!line) continue;

        const heading = line
            .toLowerCase()
            .replace(/:$/, '')
            .trim();

        if (headings[heading]) {
            current = headings[heading];
            continue;
        }

        const colon = line.indexOf(':');

        if (colon > 0) {
            const key = line
                .slice(0, colon)
                .trim()
                .toLowerCase();

            if (headings[key]) {
                current = headings[key];

                result[current] =
                    (result[current] || '') +
                    line.slice(colon + 1).trim() +
                    '\n';

                continue;
            }
        }

        if (current) {
            result[current] =
                (result[current] || '') +
                line + '\n';
        }
    }

    Object.keys(result).forEach(key => {
        result[key] = result[key].trim();
    });

    const linkedin = text.match(
        /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w%-]+/i
    );

    const github = text.match(
        /(?:https?:\/\/)?(?:www\.)?github\.com\/[\w-]+/i
    );

    const phone = text.match(
        /(?:\+91[\s-]?)?[6-9]\d{9}\b/
    );

    if (linkedin) result.linkedin = linkedin[0];
    if (github) result.github = github[0];
    if (phone) result.phone = phone[0];

    const sections = [
        'summary', 'education', 'skills',
        'experience', 'projects',
        'certifications', 'languages'
    ];

    if (!sections.some(k => result[k])) {
        result.summary = text.trim();
    }

    return result;
}

// Candidate Profile and Resume Builder

function Studio({ resume = false }) {

    const [p, P] = useState({});
    const [msg, M] = useState('');
    const [ready, R] = useState(false);
    const [template, T] = useState('classic');
    const [color, C] = useState('#17365d');
    const [font, F] = useState('Arial');
    const [photoOn, O] = useState(true);

    const [importing, setImporting] = useState(false);
    const [importedText, setImportedText] = useState('');
    const [fileName, setFileName] = useState('');
    const [importMsg, setImportMsg] = useState('');

    const u = user();

    useEffect(() => {
        if (u?.role === 'CANDIDATE') {
            api.get('/profiles/me')
                .then(r => {
                    P(r.data);
                    R(true);
                })
                .catch(e => M(error(e)));
        }
    }, []);

    if (u?.role !== 'CANDIDATE') {
        return (
            <main className="container">
                Candidate access required.
            </main>
        );
    }

    const completion = Math.round(
        allFields.filter(k =>
            String(p[k] || '').trim()
        ).length / allFields.length * 100
    );

    // Profile photo

    function photo(e, key) {
        const f = e.target.files?.[0];

        if (!f) return;

        if (
            ![
                'image/jpeg',
                'image/png',
                'image/webp'
            ].includes(f.type) ||
            f.size > 500000
        ) {
            M('Choose JPG, PNG or WebP under 500 KB');
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            P(old => ({
                ...old,
                [key]: reader.result
            }));
        };

        reader.readAsDataURL(f);
    }

    // Import Resume

    async function importResume(e) {

        const file = e.target.files?.[0];

        e.target.value = '';

        if (!file) return;

        if (!/\.(pdf|docx)$/i.test(file.name)) {
            setImportMsg('Please upload PDF or DOCX');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setImportMsg('Maximum file size is 5 MB');
            return;
        }

        try {
            setImporting(true);
            setImportedText('');
            setFileName('');
            setImportMsg('Extracting resume content...');

            const text = await extractResume(file);

            if (!text.trim()) {
                setImportMsg(
                    'No readable text found in this file.'
                );
                return;
            }

            setImportedText(text.trim());
            setFileName(file.name);

            setImportMsg(
                'Resume extracted successfully. Click Apply to Resume.'
            );

        } catch (err) {
            setImportMsg(
                'Resume import failed: ' + err.message
            );

        } finally {
            setImporting(false);
        }
    }

    // Apply Resume - Updated Function

    function applyImportedResume() {

        if (!importedText.trim()) {
            setImportMsg('Please import a resume first.');
            return;
        }

        try {
            const extracted = parseResume(importedText);

            const overwrite = Object.keys(extracted).some(
                k => String(p[k] || '').trim()
            );

            if (
                overwrite &&
                !window.confirm(
                    'Replace existing content in detected resume fields?'
                )
            ) {
                setImportMsg('Import cancelled.');
                return;
            }

            P(old => ({
                ...old,
                ...extracted
            }));

            setImportMsg(
                'Resume applied successfully. Review the preview and save.'
            );

            M('Resume updated. Click Save resume content.');

        } catch (err) {
            setImportMsg(
                'Unable to apply resume: ' + err.message
            );
        }
    }

    // Save Profile

    async function save(e) {

        e.preventDefault();

        try {
            const response = await api.put(
                '/profiles/me',
                p
            );

            P(response.data);
            M('Saved successfully');

        } catch (e) {
            M(error(e));
        }
    }

    return (

        <main className="container studio">

            <div className="dash-title">

                <div>

                    <div className="eyebrow">
                        CANDIDATE WORKSPACE
                    </div>

                    <h2>
                        {resume
                            ? 'Resume Studio'
                            : 'My Profile'}
                    </h2>

                </div>

                <a
                    className="btn small"
                    href={resume ? '/profile' : '/resume'}
                >
                    {resume
                        ? 'My profile'
                        : 'Open Resume Builder'}
                </a>

            </div>

            {!resume && (

                <section className="profile-banner">

                    <div
                        className="cover"
                        style={
                            p.coverPhoto
                                ? {
                                    backgroundImage:
                                        `url(${p.coverPhoto})`
                                }
                                : undefined
                        }
                    />

                    <div className="profile-intro">

                        {p.photo ? (

                            <img
                                className="avatar"
                                src={p.photo}
                                alt="Profile"
                            />

                        ) : (

                            <div className="avatar initials">
                                {u.name?.[0]}
                            </div>

                        )}

                        <div>

                            <h2>{u.name}</h2>

                            <p>
                                {p.headline ||
                                    'Add your professional headline'}
                            </p>

                            <p>{p.location}</p>

                        </div>

                    </div>

                    <div className="completion">

                        Profile completion: {completion}%

                        <progress
                            value={completion}
                            max="100"
                        />

                    </div>

                </section>

            )}

            <div className="studio-grid">

                <form
                    className="panel editor"
                    onSubmit={save}
                >

                    <h3>
                        {resume
                            ? 'Resume content'
                            : 'Edit profile'}
                    </h3>

                    {resume && (

                        <div
                            className="panel"
                            style={{
                                marginBottom: '20px'
                            }}
                        >

                            <h3>Import Existing Resume</h3>

                            <p>
                                Upload your existing PDF
                                or Word resume.
                            </p>

                            <input
                                type="file"
                                accept=".pdf,.docx"
                                disabled={!ready || importing}
                                onChange={importResume}
                            />

                            <small>
                                PDF or DOCX · Maximum 5 MB
                            </small>

                            {fileName && (

                                <p>
                                    <strong>
                                        Imported file:
                                    </strong>
                                    {' '}{fileName}
                                </p>

                            )}

                            {importedText && (

                                <div>

                                    <label>

                                        Extracted Resume Content

                                        <textarea
                                            rows="12"
                                            value={importedText}
                                            onChange={e =>
                                                setImportedText(
                                                    e.target.value
                                                )
                                            }
                                        />

                                    </label>

                                    <button
                                        type="button"
                                        className="btn"
                                        disabled={!ready || importing}
                                        onClick={applyImportedResume}
                                    >
                                        Apply to Resume
                                    </button>

                                    <button
                                        type="button"
                                        className="inline-link"
                                        onClick={() => {
                                            setImportedText('');
                                            setFileName('');
                                            setImportMsg('');
                                        }}
                                    >
                                        Clear imported text
                                    </button>

                                </div>

                            )}

                            <p
                                role="status"
                                style={{
                                    fontWeight: '600',
                                    marginTop: '12px'
                                }}
                            >
                                {importMsg}
                            </p>

                        </div>

                    )}

                    <label>

                        Profile photo

                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={e => photo(e, 'photo')}
                        />

                    </label>

                    <button
                        type="button"
                        className="inline-link"
                        onClick={() =>
                            P(old => ({
                                ...old,
                                photo: ''
                            }))
                        }
                    >
                        Remove photo
                    </button>

                    {!resume && (

                        <label>

                            Cover photo

                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={e =>
                                    photo(e, 'coverPhoto')
                                }
                            />

                        </label>

                    )}

                    {allFields.map(k => (

                        <label key={k}>

                            {labels[k] || k}

                            {[
                                'phone',
                                'location',
                                'headline',
                                'linkedin',
                                'github',
                                'portfolio',
                                'languages'
                            ].includes(k) ? (

                                <input
                                    value={p[k] || ''}
                                    maxLength={255}
                                    onChange={e =>
                                        P(old => ({
                                            ...old,
                                            [k]: e.target.value
                                        }))
                                    }
                                />

                            ) : (

                                <textarea
                                    rows="4"
                                    value={p[k] || ''}
                                    onChange={e =>
                                        P(old => ({
                                            ...old,
                                            [k]: e.target.value
                                        }))
                                    }
                                />

                            )}

                        </label>

                    ))}

                    <button
                        disabled={!ready || importing}
                        className="btn"
                    >
                        Save {resume
                            ? 'resume content'
                            : 'profile'}
                    </button>

                    <p role="status">{msg}</p>

                </form>

                <div className="preview-area">

                    {resume && (

                        <div className="panel resume-tools no-print">

                            <label>

                                Template

                                <select
                                    value={template}
                                    onChange={e =>
                                        T(e.target.value)
                                    }
                                >

                                    {[
                                        'classic',
                                        'modern',
                                        'minimal',
                                        'executive'
                                    ].map(t => (

                                        <option key={t}>
                                            {t}
                                        </option>

                                    ))}

                                </select>

                            </label>

                            <label>

                                Accent

                                <input
                                    type="color"
                                    value={color}
                                    onChange={e =>
                                        C(e.target.value)
                                    }
                                />

                            </label>

                            <label>

                                Font

                                <select
                                    value={font}
                                    onChange={e =>
                                        F(e.target.value)
                                    }
                                >

                                    {[
                                        'Arial',
                                        'Georgia',
                                        'Verdana'
                                    ].map(t => (

                                        <option key={t}>
                                            {t}
                                        </option>

                                    ))}

                                </select>

                            </label>

                            <label>

                                <input
                                    type="checkbox"
                                    checked={photoOn}
                                    onChange={e =>
                                        O(e.target.checked)
                                    }
                                />

                                Include photo

                            </label>

                            <button
                                className="btn"
                                onClick={() => window.print()}
                            >
                                Print / Save PDF
                            </button>

                        </div>

                    )}

                    <article
                        className={
                            'resume-preview paper ' + template
                        }
                        style={{
                            '--accent': color,
                            fontFamily: font
                        }}
                    >

                        <header className="paper-head">

                            {photoOn && p.photo && (

                                <img
                                    src={p.photo}
                                    alt="Profile"
                                />

                            )}

                            <div>

                                <h1>{u.name}</h1>

                                <strong>{p.headline}</strong>

                                <p>

                                    {[
                                        u.email,
                                        p.phone,
                                        p.location
                                    ].filter(Boolean).join(' · ')}

                                </p>

                            </div>

                        </header>

                        {[
                            'summary',
                            'education',
                            'skills',
                            'experience',
                            'projects',
                            'certifications',
                            'languages',
                            'linkedin',
                            'github',
                            'portfolio'
                        ].map(k => p[k] && (

                            <section key={k}>

                                <h3>{labels[k] || k}</h3>

                                <p
                                    style={{
                                        whiteSpace: 'pre-wrap',
                                        overflowWrap: 'anywhere'
                                    }}
                                >
                                    {p[k]}
                                </p>

                            </section>

                        ))}

                    </article>

                </div>

            </div>

        </main>

    );
}

export function Profile() {
    return <ProfessionalProfile />;
}

export function Resume() {
    return <Studio resume />;
}

// Admin Dashboard

function ProfessionalProfile() {
 const u=user(); const [p,P]=useState({}),[ready,R]=useState(false),[edit,E]=useState(''),[draft,D]=useState({}),[msg,M]=useState('');
 useEffect(()=>{if(u?.role==='CANDIDATE')api.get('/profiles/me').then(r=>{P(r.data);R(true)}).catch(e=>M(error(e)))},[]);
 if(u?.role!=='CANDIDATE')return <main className="container">Candidate access required.</main>;
 const groups=[['About',['summary']],['Education',['education']],['Skills',['skills']],['Experience',['experience']],['Projects',['projects']],['Certifications',['certifications']],['Contact & links',['phone','location','linkedin','github','portfolio','languages']]];
 function start(key){D({...p});E(key);M('')}
 async function save(){try{P((await api.put('/profiles/me',draft)).data);E('');M('Profile saved successfully')}catch(e){M(error(e))}}
 function image(e,k){const f=e.target.files?.[0];if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>500000){M('Choose JPG, PNG or WebP under 500 KB');return}const r=new FileReader();r.onload=()=>D(old=>({...old,[k]:r.result}));r.readAsDataURL(f)}
 const input=k=><label key={k}>{labels[k]||k}<textarea rows={3} value={draft[k]||''} onChange={e=>D(old=>({...old,[k]:e.target.value}))}/></label>;
 const actions=<div className="cc-actions"><button className="btn" onClick={save}>Save changes</button><button className="inline-link" onClick={()=>E('')}>Cancel</button></div>;
 return <main className="container cc-profile"><div className="dash-title"><h2>My professional profile</h2><a className="btn" href="/resume">Open Resume Builder</a></div><p role="status">{msg}</p><section className="profile-banner"><div className="cover" style={{height:110,background:"linear-gradient(120deg,#dbeafe,#6366f1)"}}/><div className="profile-intro">{p.photo?<img className="avatar" src={p.photo} alt="Profile"/>:<div className="avatar initials">{u.name?.[0]}</div>}<div><h2>{u.name}</h2><p>{p.headline||'Add your professional headline'}</p><p>{p.location}</p></div><button disabled={!ready} className="btn small" onClick={()=>start('intro')}>Edit intro</button></div><div className="completion">Profile completion: {Math.round(allFields.filter(k=>String(p[k]||'').trim()).length/allFields.length*100)}%<progress max="100" value={Math.round(allFields.filter(k=>String(p[k]||'').trim()).length/allFields.length*100)}/></div></section>{edit==='intro'&&<section className="panel">{input('headline')}{input('location')}<label>Profile photo<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>image(e,'photo')}/></label>{actions}</section>}<div className="cc-profile-grid">{groups.map(([name,keys])=><section className="panel" key={name}><div className="cc-section-head"><h3>{name}</h3><button className="inline-link" disabled={!ready||!!edit} onClick={()=>start(name)}>Edit</button></div>{edit===name?<>{keys.map(input)}{actions}</>:keys.map(k=><div key={k} className="cc-profile-text">{keys.length>1&&<strong>{labels[k]||k}: </strong>}{p[k]||'Not added yet'}</div>)}</section>)}</div></main>;
}

export function Admin(){
 const [cs,C]=useState([]),[us,U]=useState([]),[jobs,J]=useState([]),[msg,M]=useState(''),[tab,T]=useState('Overview'),[q,Q]=useState(''),[filter,F]=useState('All'),[busy,B]=useState(false),[loaded,L]=useState(false);
 async function load(){try{const [c,u,j]=await Promise.all([api.get('/admin/companies'),api.get('/admin/users'),api.get('/admin/jobs')]);C(c.data);U(u.data);J(j.data);L(true)}catch(e){M(error(e))}}
 useEffect(()=>{if(user()?.role==='ADMIN')load()},[]);
 if(user()?.role!=='ADMIN')return <main className="container">Admin access required.</main>;
 const match=(...v)=>v.join(' ').toLowerCase().includes(q.toLowerCase());
 async function verify(c,v){if(!window.confirm(`${v?'Approve':'Revoke approval for'} ${c.name}?`))return;B(true);try{await api.patch('/admin/companies/'+c.id,{verified:v});M('Company status updated');await load()}catch(e){M(error(e))}finally{B(false)}}
 const stats=[['Total users',us.length],['Candidates',us.filter(u=>u.role==='CANDIDATE').length],['Recruiters',us.filter(u=>u.role==='RECRUITER').length],['Companies',cs.length],['Verified companies',cs.filter(c=>c.verified).length],['Not approved',cs.filter(c=>!c.verified).length],['Posted jobs',jobs.length]];
 return <main className="container cc-admin"><aside className="cc-sidebar"><h3>Administration</h3><p>Management workspace</p>{['Overview','Companies','Users','Jobs'].map(t=><button key={t} className={tab===t?'active':''} onClick={()=>{T(t);Q('');F('All')}}>{t}</button>)}</aside><div className="cc-admin-main"><div className="cc-section-head"><h2>{tab}</h2><button className="btn small" onClick={load}>Refresh</button></div><p role="status">{msg}</p>{!loaded&&<p>Dashboard data not loaded yet.</p>}{tab==='Overview'&&<div className="cc-stats">{stats.map(([n,v])=><div className="panel" key={n}><span>{n}</span><h2>{loaded?v:'—'}</h2></div>)}</div>}{tab!=='Overview'&&<div className="panel cc-filters"><input placeholder={'Search '+tab.toLowerCase()} value={q} onChange={e=>Q(e.target.value)}/>{tab!=='Jobs'&&<select value={filter} onChange={e=>F(e.target.value)}>{(tab==='Companies'?['All','Approved','Not approved']:['All','CANDIDATE','RECRUITER','ADMIN']).map(v=><option key={v}>{v}</option>)}</select>}</div>}{(tab==='Companies'||tab==='Overview')&&<section className="panel cc-table"><h3>Company verification</h3><table><thead><tr><th>Company</th><th>Status</th><th>Action</th></tr></thead><tbody>{cs.filter(c=>match(c.name,c.location,c.officialEmail)&&(filter==='All'||(filter==='Approved')===!!c.verified)).map(c=><tr key={c.id}><td><strong>{c.name}</strong><br/>{c.officialEmail}<br/>{c.location}<br/>{c.registrationNumber}<br/>{c.website}<br/>{c.description}</td><td><span className={'status '+(c.verified?'selected':'')}>{c.verified?'Approved':'Not approved'}</span></td><td><button className="btn small" disabled={busy} onClick={()=>verify(c,!c.verified)}>{c.verified?'Revoke':'Approve'}</button></td></tr>)}</tbody></table></section>}{tab==='Users'&&<section className="panel cc-table"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>{us.filter(u=>match(u.name,u.email)&&(filter==='All'||u.role===filter)).map(u=><tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td></tr>)}</tbody></table></section>}{tab==='Jobs'&&<section className="panel cc-table"><table><thead><tr><th>Job</th><th>Company</th><th>Location</th></tr></thead><tbody>{jobs.filter(j=>match(j.title,j.company?.name,j.location)).map(j=><tr key={j.id}><td>{j.title}</td><td>{j.company?.name}</td><td>{j.location}</td></tr>)}</tbody></table></section>}</div></main>;
}

// Recruiter Job Management

export function ManageJobs() {

    const [jobs, J] = useState([]);
    const [job, S] = useState(null);
    const [msg, M] = useState('');

    async function load() {

        try {

            J((await api.get('/jobs/mine')).data);

        } catch (e) {
            M(error(e));
        }
    }

    useEffect(() => {
        if (user()?.role === 'RECRUITER') load();
    }, []);

    if (user()?.role !== 'RECRUITER') {
        return (
            <main className="container">
                Recruiter access required.
            </main>
        );
    }

    return (

        <main className="container">

            <h2>Manage posted jobs</h2>

            <p>{msg}</p>

            {jobs.map(j => (

                <article className="job-card" key={j.id}>

                    <div className="job-info">

                        <h3>{j.title}</h3>

                        <p>
                            {j.location} · {j.employmentType}
                        </p>

                    </div>

                    <button
                        className="btn"
                        onClick={() => S({ ...j })}
                    >
                        Edit
                    </button>

                </article>

            ))}

            {job && (

                <form
                    className="panel"
                    onSubmit={async e => {

                        e.preventDefault();

                        const min = Number(job.minSalary);
                        const max = Number(job.maxSalary);

                        if (
                            !Number.isFinite(min) ||
                            !Number.isFinite(max) ||
                            min < 0 ||
                            max < 0 ||
                            max < min
                        ) {

                            M('Enter a valid salary range.');

                            return;
                        }

                        try {

                            await api.put(
                                '/jobs/' + job.id,
                                {
                                    ...job,
                                    minSalary: min,
                                    maxSalary: max
                                }
                            );

                            S(null);
                            M('Job updated');
                            load();

                        } catch (e) {
                            M(error(e));
                        }

                    }}
                >

                    {[
                        'title',
                        'location',
                        'skills',
                        'description',
                        'minSalary',
                        'maxSalary'
                    ].map(k => (

                        <label key={k}>

                            {{
                                title: 'Job Title',
                                location: 'Job Location',
                                skills: 'Required Skills',
                                description: 'Job Description',
                                minSalary: 'Minimum Salary',
                                maxSalary: 'Maximum Salary'
                            }[k]}

                            <input
                                required
                                type={
                                    [
                                        'minSalary',
                                        'maxSalary'
                                    ].includes(k)
                                        ? 'number'
                                        : 'text'
                                }
                                min={
                                    [
                                        'minSalary',
                                        'maxSalary'
                                    ].includes(k)
                                        ? 0
                                        : undefined
                                }
                                className={['minSalary','maxSalary'].includes(k) ? 'salary-input' : undefined}
                                step={['minSalary','maxSalary'].includes(k) ? 'any' : undefined}
                                value={job[k] ?? ''}
                                onChange={e =>
                                    S({
                                        ...job,
                                        [k]: e.target.value
                                    })
                                }
                            />

                        </label>

                    ))}

                    <select
                        value={job.employmentType}
                        onChange={e =>
                            S({
                                ...job,
                                employmentType: e.target.value
                            })
                        }
                    >

                        {[
                            'FULL_TIME',
                            'PART_TIME',
                            'CONTRACT',
                            'INTERNSHIP',
                            'REMOTE'
                        ].map(t => (

                            <option key={t}>{t}</option>

                        ))}

                    </select>

                    <button className="btn">
                        Save changes
                    </button>

                    <button
                        type="button"
                        className="inline-link"
                        onClick={() => S(null)}
                    >
                        Cancel
                    </button>

                </form>

            )}

        </main>

    );
}
