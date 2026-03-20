const JOBS = [
  { id:1, title:"Frontend Developer",   type:"Full-time", dept:"Engineering", salary:"₱45,000/mo", desc:"Build and maintain web interfaces using HTML, CSS, and JavaScript. Collaborate with the design team to create responsive, user-friendly pages.", apps:0 },
  { id:2, title:"Backend Engineer",     type:"Full-time", dept:"Engineering", salary:"₱55,000/mo", desc:"Develop and maintain REST APIs using Node.js. Handle database design, server-side logic, and system integrations.", apps:0 },
  { id:3, title:"UI/UX Designer",       type:"Part-time", dept:"Design",      salary:"₱40,000/mo", desc:"Create user-friendly designs for web and mobile apps. Run user research, build wireframes, and maintain the design system.", apps:0 },
  { id:4, title:"Marketing Specialist", type:"Full-time", dept:"Marketing",   salary:"₱32,000/mo", desc:"Plan and run digital marketing campaigns across social media, SEO, and email. Track performance metrics and optimize ROI.", apps:0 },
  { id:5, title:"Data Analyst",         type:"Part-time", dept:"Analytics",   salary:"₱28,000/mo", desc:"Analyze business data and create reports and dashboards. Present actionable insights to the team each week.", apps:0 },
];

let jobs       = JOBS.map(j => ({ ...j }));
let postedJobs = [];
let picked     = null;

function goTo(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('nav ul a').forEach(a => a.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  document.getElementById('nav-' + id).classList.add('active');
  window.scrollTo({ top: 0 });
}

function toggleStep(el, idx) {
  const d = document.getElementById('sd-' + idx);
  if (d) d.classList.toggle('open');
}

function pickRow(row) {
  document.querySelectorAll('.flow-table tbody tr').forEach(r => r.classList.remove('sel'));
  row.classList.add('sel');
}

function switchTab(name) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  event.currentTarget.classList.add('active');
  if (name === 'listings') renderListings();
}

function renderJobs(list) {
  const el = document.getElementById('job-list');
  if (!list.length) {
    el.innerHTML = '<p style="text-align:center;color:#aaa;padding:20px;font-size:13px">No jobs found.</p>';
    return;
  }
  el.innerHTML = list.map(j => `
    <div class="job-card${picked && picked.id === j.id ? ' picked' : ''}" onclick="selectJob(${j.id})">
      <div>
        <div class="job-title">${j.title}</div>
        <div class="job-meta">${j.dept} &middot; ${j.salary}</div>
      </div>
      <span class="jtype ${j.type === 'Full-time' ? 't-f' : 't-p'}">${j.type}</span>
    </div>`).join('');
}

function filterJobs() {
  const q = (document.getElementById('sq').value || '').toLowerCase();
  const t = document.getElementById('st').value;
  renderJobs(jobs.filter(j =>
    (j.title.toLowerCase().includes(q) || j.dept.toLowerCase().includes(q)) &&
    (!t || j.type === t)
  ));
}

function selectJob(id) {
  picked = jobs.find(j => j.id === id);
  filterJobs();

  document.getElementById('jd-title').textContent = picked.title;
  document.getElementById('jd-meta').textContent  = `${picked.dept} · ${picked.type} · ${picked.salary}`;
  document.getElementById('jd-desc').textContent  = picked.desc;

  const btn = document.getElementById('apply-btn');
  btn.style.display = '';
  btn.textContent   = 'Apply for this Job';

  document.getElementById('apply-form').classList.remove('show');
  document.getElementById('apply-ok').classList.remove('show');

  const d = document.getElementById('job-detail');
  d.classList.add('show');
  d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function toggleApply() {
  const f   = document.getElementById('apply-form');
  const btn = document.getElementById('apply-btn');
  f.classList.toggle('show');
  btn.textContent = f.classList.contains('show') ? 'Cancel' : 'Apply for this Job';
}

function submitApply() {
  const name  = (document.getElementById('a-name').value  || '').trim();
  const email = (document.getElementById('a-email').value || '').trim();
  if (!name || !email)      { alert('Please fill in your name and email.'); return; }
  if (!email.includes('@')) { alert('Please enter a valid email.');         return; }

  if (picked) picked.apps++;
  document.getElementById('apply-form').classList.remove('show');
  document.getElementById('apply-btn').style.display = 'none';
  document.getElementById('apply-ok').classList.add('show');
  document.getElementById('a-name').value  = '';
  document.getElementById('a-email').value = '';
  document.getElementById('a-note').value  = '';
  renderListings();
}

function postJob() {
  const title  = (document.getElementById('p-title').value  || '').trim();
  const desc   = (document.getElementById('p-desc').value   || '').trim();
  const salary = (document.getElementById('p-salary').value || '').trim() || 'Negotiable';
  const type   = document.getElementById('p-type').value;
  const dept   = (document.getElementById('p-dept').value   || '').trim() || 'General';

  if (!title || !desc) { alert('Job title and description are required.'); return; }

  const j = { id: Date.now(), title, type, dept, salary, desc, apps: 0 };
  jobs.push(j);
  postedJobs.push(j);

  document.getElementById('post-ok').classList.add('show');
  setTimeout(() => document.getElementById('post-ok').classList.remove('show'), 3000);

  ['p-title','p-salary','p-dept','p-desc'].forEach(id => document.getElementById(id).value = '');
  filterJobs();
  renderListings();
}

function deleteJob(id) {
  if (!confirm('Are you sure you want to delete this job listing?')) return;

  jobs       = jobs.filter(j => j.id !== id);
  postedJobs = postedJobs.filter(j => j.id !== id);

  if (picked && picked.id === id) {
    picked = null;
    document.getElementById('job-detail').classList.remove('show');
  }

  filterJobs();
  renderListings();
}

function renderListings() {
  const all   = [...JOBS, ...postedJobs];
  const tbody = document.getElementById('listings-body');

  if (!all.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#bbb;padding:20px">No listings yet.</td></tr>';
    return;
  }

  tbody.innerHTML = all.map(j => {
    const live = jobs.find(lj => lj.id === j.id);
    const apps = live ? live.apps : j.apps;
    return `<tr>
      <td style="font-weight:600">${j.title}</td>
      <td>${j.type}</td>
      <td>${j.dept}</td>
      <td style="font-weight:700;color:${apps > 0 ? '#059669' : '#bbb'}">${apps}</td>
      <td><button class="del-btn" onclick="deleteJob(${j.id})">Delete</button></td>
    </tr>`;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderJobs(jobs);
  renderListings();
});