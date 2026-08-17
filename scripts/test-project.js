const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const root = path.join(__dirname, '..');
const required = [
  'package.json','frontend/index.html','frontend/js/app.js','frontend/css/style.css',
  'frontend/assets/fittrack-logo.svg','backend/server.js','backend/seed.js',
  'backend/middleware/authMiddleware.js','backend/routes/authRoutes.js',
  'backend/routes/exerciseRoutes.js','backend/routes/workoutRoutes.js',
  'backend/routes/progressRoutes.js','backend/routes/analyticsRoutes.js',
  'backend/models/User.js','backend/models/Exercise.js','backend/models/Workout.js',
  'backend/models/Progress.js','backend/models/WorkoutPlan.js'
];
let failed = 0;
function ok(label, pass){ console.log(`${pass ? 'PASS' : 'FAIL'} - ${label}`); if(!pass) failed++; }
for (const file of required) ok(`required file: ${file}`, fs.existsSync(path.join(root,file)));

const pkg = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
ok('package has start script', pkg.scripts && pkg.scripts.start === 'node backend/server.js');
ok('package has test script', pkg.scripts && pkg.scripts.test === 'node scripts/test-project.js');

const filesToCheck = [
  'frontend/js/app.js','backend/server.js','backend/seed.js',
  ...fs.readdirSync(path.join(root,'backend/routes')).filter(x=>x.endsWith('.js')).map(x=>'backend/routes/'+x),
  ...fs.readdirSync(path.join(root,'backend/models')).filter(x=>x.endsWith('.js')).map(x=>'backend/models/'+x)
];
for (const file of filesToCheck) {
  const r = cp.spawnSync(process.execPath,['--check',path.join(root,file)],{encoding:'utf8'});
  ok(`syntax: ${file}`, r.status === 0);
}

const html = fs.readFileSync(path.join(root,'frontend/index.html'),'utf8');
const app = fs.readFileSync(path.join(root,'frontend/js/app.js'),'utf8');
const seed = fs.readFileSync(path.join(root,'backend/seed.js'),'utf8');
const ids = new Set([...html.matchAll(/id=["']([^"']+)["']/g)].map(m=>m[1]));
const refs = new Set([...app.matchAll(/\$\(["']([^"']+)["']\)/g)].map(m=>m[1]));
const missing = [...refs].filter(x=>!ids.has(x));
ok('all JS DOM ids exist in HTML', missing.length === 0);
if (missing.length) console.log('  Missing:', missing.join(', '));

const programBlock = app.match(/const programs=\[(.*?)\];/s);
ok('8 workout programs configured', !!programBlock && (programBlock[1].match(/\["/g)||[]).length === 8);
const tipBlock = app.match(/const tips=\[(.*?)\];/s);
ok('12 fitness tips configured', !!tipBlock && (tipBlock[1].match(/\["/g)||[]).length === 12);
ok('24 seeded exercises configured', (seed.match(/\["/g)||[]).length >= 24);
ok('YouTube tutorial generation exists', /youtube\.com\/results\?search_query/.test(seed) && /getTutorialUrl/.test(app));
ok('timer controls exist', /startTimer\(\)/.test(html) && /pauseTimer\(\)/.test(html) && /resetTimer\(\)/.test(html));
ok('theme persistence exists', /fittrack_theme/.test(app));
ok('sidebar navigation exists', /sideNavigate/.test(app) && /side-links/.test(html));
ok('analytics endpoint exists', /\/dashboard/.test(fs.readFileSync(path.join(root,'backend/routes/analyticsRoutes.js'),'utf8')));
ok('recommended completion creates workout + progress', /Workout\.create/.test(fs.readFileSync(path.join(root,'backend/routes/workoutRoutes.js'),'utf8')) && /Progress\.create/.test(fs.readFileSync(path.join(root,'backend/routes/workoutRoutes.js'),'utf8')));
ok('recommended completion prevents same-day duplicate', /already completed today/.test(fs.readFileSync(path.join(root,'backend/routes/workoutRoutes.js'),'utf8')));
ok('recommended completion has client-side double-click guard', /completingWorkout/.test(app));
ok('program Start Plan updates recommendation', /await recommend\(\)/.test(app) && /fitnessGoal:goal/.test(app));
ok('history date filters progress timeline', /const selected=\$\("historyDate"\)/.test(app));
ok('notification button has behavior', /showNotifications/.test(app));
ok('registration validates password length', /Password must be at least 6 characters/.test(fs.readFileSync(path.join(root,'backend/routes/authRoutes.js'),'utf8')));
ok('.env is ignored', fs.readFileSync(path.join(root,'.gitignore'),'utf8').split(/\r?\n/).includes('.env'));
ok('.env.example exists', fs.existsSync(path.join(root,'.env.example')));

if (failed) {
  console.error(`\n${failed} automated project checks failed.`);
  process.exit(1);
}
console.log('\nALL AUTOMATED FITTRACK CHECKS PASSED.');
