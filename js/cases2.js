/* Casos prácticos de los módulos que no tenían: métricas, redes, informes, detección, cloud, pentesting, Active Directory y GRC.
   Formatos lo más parecidos posible a los reales, con ruido y pistas falsas. Todo es sintético.
   Dificultad d: 1 base · 2 medio · 3 difícil · 4 experto (más volumen, pistas falsas, rastros borrados y preguntas extra). */

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function kit(seed) {
  const r = rng(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = a => a[int(0, a.length - 1)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const used = new Set();
  const pub = () => { let ip; do { ip = `${pick(['203.0.113', '198.51.100', '192.0.2'])}.${int(2, 250)}`; } while (used.has(ip)); used.add(ip); return ip; };
  const priv = (net) => { let ip; do { ip = `${net || `10.${int(0, 20)}.${int(1, 60)}`}.${int(10, 240)}`; } while (used.has(ip)); used.add(ip); return ip; };
  const p2 = n => String(n).padStart(2, '0'), hms = s => `${p2(Math.floor(s / 3600) % 24)}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`;
  return { r, int, pick, shuffle, pub, priv, p2, hms };
}
const norm = s => String(s ?? '').trim().toLowerCase().replace(/^["'`]+|["'`.]+$/g, '');
const same = a => v => norm(v) === norm(a);
const num = a => v => Number(String(v).replace(/[^\d-]/g, '')) === a && /\d/.test(String(v));
const user = a => v => norm(v).split('@')[0].replace(/^.*\\/, '') === norm(a);
const ipIs = a => v => norm(v).replace('::ffff:', '') === a;
const list = a => v => (String(v).match(/[a-z0-9]+/gi) || []).map(x => x.toLowerCase()).join(',') === a.map(x => String(x).toLowerCase()).join(',');
const D = o => Math.max(1, Math.min(4, Math.round(+o.d || 1)));
const DAY = '2026-05-14';

/* ---------- Cloud: clave de acceso comprometida en CloudTrail ---------- */
function cloudtrail(seed, o = {}) {
  const k = kit(seed), d = D(o), users = k.shuffle(['ana.ruiz', 'dev-pipeline', 'm.soler', 'svc-backup', 'j.ortega', 'ops-admin', 'l.vidal']);
  const victim = users.find(u => u !== 'ops-admin'), others = users.filter(u => u !== victim), key = u => 'AKIA' + [...u + 'k'].map((c, i) => 'ABCDEFGHJKLMNPQRSTUVWXYZ234567'[(c.charCodeAt(0) * (i + 7) + seed) % 30 >>> 0]).join('').padEnd(16, 'Q').slice(0, 16);
  const office = k.pub(), attacker = k.pub(), attacker2 = k.pub(), travel = k.pub();
  const bucket = `${k.pick(['nominas', 'clientes-export', 'backups-db', 'contratos-legal'])}-${k.int(100, 999)}`, pub2 = `web-estaticos-${k.int(10, 99)}`;
  const backdoor = `${k.pick(['svc-monitor', 'aws-support-sync', 'iam-audit', 'sys-health'])}${k.int(1, 9)}`, trail = k.pick(['org-trail', 'management-events', 'audit-main']), n = k.int(12, 30) + d * 4, n2 = k.int(4, 9);
  const ev = [], add = (s, u, ip, src, name, rp, err, kid) => ev.push({ s, l: JSON.stringify({ eventTime: `${DAY}T${k.hms(s)}Z`, eventSource: `${src}.amazonaws.com`, eventName: name, awsRegion: 'eu-west-1', sourceIPAddress: ip, userIdentity: { type: 'IAMUser', userName: u, accessKeyId: kid || key(u) }, ...(rp ? { requestParameters: rp } : {}), ...(err ? { errorCode: err } : {}) }) });
  const normal = [['ec2', 'DescribeInstances'], ['s3', 'ListBuckets'], ['sts', 'GetCallerIdentity'], ['logs', 'FilterLogEvents'], ['s3', 'GetObject', { bucketName: pub2, key: 'index.html' }], ['s3', 'PutObject', { bucketName: pub2, key: 'assets/app.js' }], ['cloudwatch', 'GetMetricData'], ['iam', 'ListRoles']];
  for (let i = 0; i < 28 * d; i++) { const a = k.pick(normal); add(k.int(6 * 3600, 20 * 3600), k.pick(users), office, a[0], a[1], a[2]); }
  /* Uso legítimo del mismo bucket desde la oficina: para contar bien hay que filtrar por IP */
  if (d >= 2) for (let i = 0; i < 3 * d; i++) add(k.int(8 * 3600, 18 * 3600), k.pick(others), office, 's3', 'GetObject', { bucketName: bucket, key: `informes/${k.int(1, 40)}.pdf` });
  let t = k.int(1, 4) * 3600 + k.int(0, 3000); const t0 = t, step = () => (t += k.int(4, 40));
  add(step(), victim, attacker, 'sts', 'GetCallerIdentity'); add(step(), victim, attacker, 'iam', 'ListUsers');
  if (d >= 2) add(step(), victim, attacker, 'iam', 'ListAccessKeys', { userName: 'ops-admin' }, 'AccessDenied');
  add(step(), victim, attacker, 's3', 'ListBuckets');
  if (d >= 3) add(step(), victim, attacker, 'cloudtrail', 'StopLogging', { name: trail });
  add(step(), victim, attacker, 'iam', 'CreateUser', { userName: backdoor });
  add(step(), victim, attacker, 'iam', 'AttachUserPolicy', { userName: backdoor, policyArn: 'arn:aws:iam::aws:policy/AdministratorAccess' });
  add(step(), victim, attacker, 'iam', 'CreateAccessKey', { userName: backdoor });
  for (let i = 0; i < n; i++) add((t += k.int(1, 5)), victim, attacker, 's3', 'GetObject', { bucketName: bucket, key: `export/part-${String(i + 1).padStart(4, '0')}.csv` });
  if (d >= 3) { /* pista falsa: alguien de viaje, desde una IP nueva, sin hacer nada raro */
    const tv = others.find(u => u !== 'ops-admin'); let s = k.int(9, 12) * 3600; ['ConsoleLogin', 'DescribeInstances', 'GetMetricData', 'DescribeInstances'].forEach((nm, i) => add((s += k.int(30, 400)), tv, travel, i ? (nm === 'GetMetricData' ? 'cloudwatch' : 'ec2') : 'signin', nm)); }
  if (d >= 4) { /* pista falsa: un alta legítima de usuario; y la puerta trasera usada después desde otra IP */
    const s = k.int(9, 16) * 3600; add(s, 'ops-admin', office, 'iam', 'CreateUser', { userName: 'nuevo.empleado' }); add(s + 20, 'ops-admin', office, 'iam', 'AddUserToGroup', { userName: 'nuevo.empleado', groupName: 'lectura' });
    let s2 = t + k.int(1800, 5000); add((s2 += 5), backdoor, attacker2, 'sts', 'GetCallerIdentity', null, null, key(backdoor)); for (let i = 0; i < n2; i++) add((s2 += k.int(2, 9)), backdoor, attacker2, 's3', 'GetObject', { bucketName: bucket, key: `export/full-${i + 1}.zip` }, null, key(backdoor)); }
  ev.sort((a, b) => a.s - b.s);
  const q = [
    { q: '¿Qué usuario de IAM tiene la clave de acceso comprometida?', ok: user(victim), hint: 'Busca una clave que de repente se usa desde una IP distinta a la habitual y empieza a tocar IAM.' },
    { q: '¿Desde qué IP la usó el atacante?', ok: ipIs(attacker), hint: 'Es la sourceIPAddress de los eventos CreateUser y AttachUserPolicy que no vienen de la oficina.' },
    { q: '¿Qué usuario creó como puerta trasera?', ok: user(backdoor), hint: 'Mira el CreateUser hecho desde la IP del atacante, no el de la oficina.' },
    { q: '¿De qué bucket extrajo datos?', ok: same(bucket), hint: 'Los GetObject en ráfaga desde la IP del atacante apuntan todos al mismo bucket.' },
    { q: '¿Cuántos objetos descargó desde esa IP?', ok: num(n), hint: 'Cuenta los GetObject con esa sourceIPAddress. Desde la oficina también se lee ese bucket: no los mezcles.' }];
  if (d >= 3) q.push({ q: '¿Qué trail dejó de registrar para borrar su rastro?', ok: same(trail), hint: 'Busca un evento de cloudtrail.amazonaws.com hecho por el atacante.' });
  if (d >= 4) q.push({ q: '¿Desde qué otra IP se usó después la puerta trasera?', ok: ipIs(attacker2), hint: 'Filtra por userName igual al usuario creado por el atacante.' });
  return { kind: 'cloudtrail', d, facts: { travel, office, victim, attacker, backdoor, bucket, n, trail, attacker2, time: k.hms(t0) }, title: 'Alerta de actividad inusual en IAM', intro: `GuardDuty avisa de llamadas a IAM desde una IP nueva. Tienes los eventos de CloudTrail del día. La oficina sale siempre por ${office}.`,
    files: [{ name: 'cloudtrail.jsonl', text: ev.map(e => e.l).join('\n') }], questions: q };
}

/* ---------- Redes: escaneo interno, exfiltración y baliza en un log de cortafuegos ---------- */
function flow(seed, o = {}) {
  const k = kit(seed), d = D(o), net = `10.${k.int(1, 9)}.${k.int(1, 40)}`, hosts = Array.from({ length: 8 + d * 2 }, () => k.priv(net));
  const scanner = hosts[0], target = k.priv(`10.${k.int(10, 19)}.${k.int(1, 40)}`), exfil = k.pub(), c2 = k.pub(), beaconHost = hosts[1], interval = k.pick([30, 60, 120, 300]);
  const open = k.shuffle([22, 80, 135, 139, 443, 445, 3389]).slice(0, k.int(2, 3)).sort((a, b) => a - b), P = k.int(18, 30) + d * 8;
  const closed = k.shuffle(Array.from({ length: 1024 }, (_, i) => i + 1).filter(p => !open.includes(p))).slice(0, P - open.length), ports = k.shuffle([...open, ...closed]);
  const big = k.int(6, 14), ev = [], line = (s, act, proto, src, sp, dst, dp, bytes) => ev.push({ s, l: `${DAY}T${k.hms(s)}Z ${act.padEnd(5)} ${proto} ${src}:${sp} -> ${dst}:${dp} bytes=${bytes}` });
  const sites = Array.from({ length: 14 + d * 6 }, () => k.pub());
  for (let i = 0; i < 40 * d; i++) { const h = k.pick(hosts), s = k.int(7 * 3600, 19 * 3600); if (k.r() < .25) line(s, 'ALLOW', 'UDP', h, k.int(49152, 65000), `${net}.2`, 53, k.int(60, 300)); else line(s, 'ALLOW', 'TCP', h, k.int(49152, 65000), k.pick(sites), k.pick([443, 443, 443, 80]), k.int(800, 1900000)); }
  let t = k.int(1, 3) * 3600 + k.int(0, 3000);
  ports.forEach(p => { t += k.int(0, 2); line(t, open.includes(p) ? 'ALLOW' : 'DENY', 'TCP', scanner, k.int(49152, 65000), target, p, open.includes(p) ? k.int(60, 400) : 0); });
  let te = t + k.int(900, 2400); for (let i = 0; i < big; i++) { te += k.int(20, 200); line(te, 'ALLOW', 'TCP', target, k.int(49152, 65000), exfil, 443, k.int(12, 95) * 1000000 + k.int(0, 999999)); }
  if (d >= 2) { const bk = k.priv(`10.${k.int(10, 19)}.${k.int(41, 60)}`), src = hosts[2]; let s = 2 * 3600; for (let i = 0; i < 4 + d; i++) { s += k.int(60, 300); line(s, 'ALLOW', 'TCP', src, k.int(49152, 65000), bk, 445, k.int(200, 900) * 1000000); } }
  if (d >= 3) { let s = 6 * 3600 + k.int(0, 600); for (let i = 0; i < 10 + d * 4; i++) { line(s, 'ALLOW', 'TCP', beaconHost, k.int(49152, 65000), c2, 443, k.int(380, 420)); s += interval; } }
  ev.sort((a, b) => a.s - b.s);
  const q = [
    { q: '¿Qué IP interna está escaneando puertos?', ok: ipIs(scanner), hint: 'Busca un origen con muchos DENY seguidos hacia el mismo destino y puertos distintos.' },
    { q: '¿A cuántos puertos distintos del objetivo probó?', ok: num(P), hint: 'Filtra origen y destino del escaneo y cuenta los puertos de destino distintos, permitidos y denegados.' },
    { q: '¿A qué IP externa se envían después los datos?', ok: ipIs(exfil), hint: 'Fíjate en bytes: las conexiones salientes normales no pasan de 2 MB.' },
    { q: '¿Cuántas conexiones de más de 10 MB hubo hacia esa IP?', ok: num(big), hint: 'Filtra por esa IP de destino y cuenta las que superan 10000000 bytes.' }];
  if (d >= 3) q.push({ q: '¿Qué IP externa recibe conexiones a intervalos regulares (baliza)?', ok: ipIs(c2), hint: 'Agrupa por destino: una IP externa recibe muchas conexiones pequeñas y casi iguales desde un solo equipo.' }, { q: '¿Cada cuántos segundos se repite?', ok: num(interval), hint: 'Resta la hora de dos conexiones consecutivas de la baliza.' });
  if (d >= 4) q.push({ q: '¿Qué puertos del objetivo respondieron al escaneo? (de menor a mayor, separados por comas)', ok: list(open), hint: 'Son los puertos del escaneo con acción ALLOW.' });
  return { kind: 'flow', d, facts: { beaconHost, scanner, target, P, exfil, big, c2, interval, open }, title: 'Tráfico anómalo de madrugada', intro: `El cortafuegos interno marca un pico de conexiones denegadas. Tienes su log del día (red de usuarios ${net}.0/24). Las copias de seguridad internas son tráfico esperado.`,
    files: [{ name: 'firewall.log', text: ev.map(e => e.l).join('\n') }], questions: q };
}

/* ---------- Pentesting: leer la salida de nmap de una red ---------- */
function nmap(seed, o = {}) {
  const k = kit(seed), d = D(o), net = `10.${k.int(10, 60)}.${k.int(1, 250)}`;
  const web8 = k.pick([8080, 8443, 8888, 9090, 8000]), sshOld = k.pick(['5.3', '5.9p1', '6.6.1p1']);
  const ROLES = {
    dc: [[53, 'domain', 'Simple DNS Plus'], [88, 'kerberos-sec', 'Microsoft Windows Kerberos'], [135, 'msrpc', 'Microsoft Windows RPC'], [139, 'netbios-ssn', 'Microsoft Windows netbios-ssn'], [389, 'ldap', 'Microsoft Windows Active Directory LDAP'], [445, 'microsoft-ds', ''], [636, 'tcpwrapped', ''], [3268, 'ldap', 'Microsoft Windows Active Directory LDAP'], ...(k.r() < .5 ? [[3389, 'ms-wbt-server', 'Microsoft Terminal Services']] : []), ...(k.r() < .5 ? [[464, 'kpasswd5', '']] : [])],
    legacy: [[21, 'ftp', 'vsftpd 2.3.5'], [22, 'ssh', `OpenSSH ${sshOld} (protocol 2.0)`], [23, 'telnet', 'Linux telnetd'], ...(k.r() < .5 ? [[111, 'rpcbind', '2-4 (RPC #100000)']] : [])],
    dev: [[22, 'ssh', 'OpenSSH 8.9p1 Ubuntu 3ubuntu0.6 (Ubuntu Linux; protocol 2.0)'], [web8, 'http', k.pick(['Jetty 10.0.13', 'Apache Tomcat 9.0.71', 'Werkzeug httpd 2.2.2 (Python 3.10.6)'])]],
    web: [[80, 'http', 'nginx 1.24.0'], [443, 'ssl/http', 'nginx 1.24.0']],
    db: [[22, 'ssh', 'OpenSSH 9.2p1 Debian 2 (protocol 2.0)'], [k.pick([3306, 5432]), 'sql', '']],
    ws: [[135, 'msrpc', 'Microsoft Windows RPC'], [139, 'netbios-ssn', 'Microsoft Windows netbios-ssn'], [445, 'microsoft-ds', ''], [3389, 'ms-wbt-server', 'Microsoft Terminal Services']],
    files: [[22, 'ssh', 'OpenSSH 7.4 (protocol 2.0)'], [139, 'netbios-ssn', 'Samba smbd 4.6.2'], [445, 'netbios-ssn', 'Samba smbd 4.6.2']],
    printer: [[80, 'http', 'HP LaserJet http config'], [515, 'printer', ''], [631, 'ipp', ''], [9100, 'jetdirect', '']]
  };
  ROLES.db[1] = ROLES.db[1][0] === 3306 ? [3306, 'mysql', 'MySQL 8.0.33'] : [5432, 'postgresql', 'PostgreSQL DB 14.7'];
  const roles = k.shuffle(['dc', 'legacy', 'dev', ...k.shuffle(['web', 'db', 'ws', 'printer']).slice(0, d), ...(d >= 3 ? ['files'] : []), ...(d >= 4 ? ['ws'] : [])]);
  const hosts = roles.map(r => ({ r, ip: k.priv(net), ports: ROLES[r] })).sort((a, b) => +a.ip.split('.')[3] - +b.ip.split('.')[3]);
  const smb = h => h.ports.some(p => p[0] === 445), signed = h => h.r === 'dc';
  const txt = hosts.map(h => { const w = Math.max(...h.ports.map(p => `${p[0]}/tcp`.length)), filt = d >= 3 ? k.int(0, 3) : 0;
    return `Nmap scan report for ${h.ip}\nHost is up (0.00${k.int(10, 95)}s latency).\nNot shown: ${1000 - h.ports.length - filt} closed tcp ports (reset)${filt ? `, ${filt} filtered tcp ports (no-response)` : ''}\nPORT${' '.repeat(w - 3)} STATE SERVICE${' '.repeat(7)} VERSION\n` +
      h.ports.map(p => `${`${p[0]}/tcp`.padEnd(w)}  open  ${p[1].padEnd(14)} ${p[2]}`.trimEnd()).join('\n') +
      (d >= 4 && smb(h) ? `\n\nHost script results:\n| smb2-security-mode:\n|   3:1:1:\n|_    Message signing enabled ${signed(h) ? 'and required' : 'but not required'}` : ''); }).join('\n\n');
  const by = r => hosts.find(h => h.r === r);
  const q = [
    { q: '¿Qué IP es el controlador de dominio?', ok: ipIs(by('dc').ip), hint: 'Kerberos (88), LDAP (389) y DNS (53) juntos solo los tiene un tipo de servidor.' },
    { q: '¿Cuántos puertos abiertos tiene ese controlador de dominio?', ok: num(by('dc').ports.length), hint: 'Cuenta las líneas «open» de su bloque.' },
    { q: '¿Qué IP ofrece administración remota sin cifrar?', ok: ipIs(by('legacy').ip), hint: 'Busca Telnet (23/tcp).' },
    { q: '¿En qué puerto no estándar hay un servidor web?', ok: num(web8), hint: 'Mira la columna SERVICE: hay un «http» que no está en el 80 ni en el 443.' }];
  if (d >= 3) q.push({ q: '¿Qué IP tiene la versión de OpenSSH más antigua?', ok: ipIs(by('legacy').ip), hint: 'Compara el número de versión de cada línea «ssh».' });
  if (d >= 4) q.push({ q: '¿Cuántos equipos tienen SMB sin firma obligatoria?', ok: num(hosts.filter(h => smb(h) && !signed(h)).length), hint: 'Cuenta los bloques con «Message signing enabled but not required».' });
  return { kind: 'nmap', d, facts: { dc: by('dc').ip, legacy: by('legacy').ip, web8, hosts: hosts.length }, title: 'Primer reconocimiento de la red', intro: `Pentest interno autorizado en un laboratorio. Has lanzado nmap -sV${d >= 4 ? ' con scripts de SMB' : ''} contra ${net}.0/24 y esto es lo que responde.`,
    files: [{ name: 'nmap.txt', text: `# Nmap 7.94 scan initiated as: nmap -sV${d >= 4 ? ' --script smb2-security-mode' : ''} -oN nmap.txt ${net}.0/24\n${txt}\n\n# Nmap done: 256 IP addresses (${hosts.length} hosts up)` }], questions: q };
}

/* ---------- Active Directory: Kerberoasting en eventos 4769 ---------- */
function kerb(seed, o = {}) {
  const k = kit(seed), d = D(o), dom = 'CORP.EXAMPLE', net = `10.${k.int(1, 9)}.${k.int(1, 40)}`;
  const people = k.shuffle(['j.perez', 'm.garcia', 'l.navarro', 'c.romero', 'a.molina', 's.ortiz', 'r.castro', 'n.vega', 'e.marin', 'p.iglesias']), roaster = people[0], noPre = people[1];
  const SVC = k.shuffle(['svc_sql', 'svc_web', 'svc_backup', 'svc_sccm', 'svc_ftp', 'svc_report', 'svc_jenkins', 'svc_share', 'svc_print', 'svc_crm', 'svc_erp', 'svc_mail', 'svc_vpn', 'svc_bi', 'svc_hr', 'svc_app']);
  const n = k.int(6, 9) + d, roasted = SVC.slice(0, n), cracked = k.pick(roasted), ipOf = {}; people.forEach(p => { ipOf[p] = k.priv(net); });
  const srvNet = `10.${k.int(10, 19)}.${k.int(1, 40)}`, srvIp = {}; SVC.forEach(s => { srvIp[s] = k.priv(srvNet); });
  const ev = [], e = (s, id, f) => ev.push({ s, l: `${DAY} ${k.hms(s)} EventID=${id} ${Object.entries(f).map(([a, b]) => `${a}=${b}`).join(' ')}` });
  const tgs = (s, acc, svc, ip, et) => e(s, 4769, { AccountName: `${acc}@${dom}`, ServiceName: svc, ClientAddress: `::ffff:${ip}`, TicketEncryptionType: et, Status: '0x0' });
  for (let i = 0; i < 30 * d; i++) { const p = k.pick(people); tgs(k.int(7 * 3600, 18 * 3600), p, k.pick([...SVC, 'krbtgt', 'krbtgt', 'DC01$', 'FS01$']), ipOf[p], '0x12'); }
  if (d >= 2) for (let i = 0; i < 6; i++) tgs(k.int(8 * 3600, 12 * 3600), roaster, k.pick(SVC), ipOf[roaster], '0x12');
  let t = k.int(13, 15) * 3600 + k.int(0, 3000); roasted.forEach(s => { t += k.int(0, 3); tgs(t, roaster, s, ipOf[roaster], '0x17'); });
  const legacy = 'app_legacy', legIp = k.priv(srvNet), legSvc = SVC[SVC.length - 1];
  if (d >= 3) { let s = 7 * 3600; for (let i = 0; i < 10 + d * 2; i++) { s += k.int(900, 2400); tgs(s, legacy, legSvc, legIp, '0x17'); } }
  for (let i = 0; i < 8 * d; i++) { const s = k.pick(SVC); e(k.int(7 * 3600, 20 * 3600), 4624, { LogonType: 5, TargetUserName: s, IpAddress: srvIp[s], AuthenticationPackageName: 'Kerberos' }); }
  e(t + k.int(1500, 3600), 4624, { LogonType: 3, TargetUserName: cracked, IpAddress: ipOf[roaster], AuthenticationPackageName: 'NTLM' });
  for (let i = 0; i < 6 * d; i++) { const p = k.pick(people); e(k.int(7 * 3600, 10 * 3600), 4768, { AccountName: p, ClientAddress: `::ffff:${ipOf[p]}`, PreAuthType: 2, TicketEncryptionType: '0x12', Status: '0x0' }); }
  if (d >= 4) e(t - k.int(600, 1500), 4768, { AccountName: noPre, ClientAddress: `::ffff:${ipOf[roaster]}`, PreAuthType: 0, TicketEncryptionType: '0x17', Status: '0x0' });
  ev.sort((a, b) => a.s - b.s);
  const q = [
    { q: '¿Qué cuenta está haciendo Kerberoasting?', ok: user(roaster), hint: 'Busca una ráfaga de 4769 con cifrado 0x17 (RC4) para muchos servicios distintos en pocos segundos.' },
    { q: '¿Desde qué IP?', ok: ipIs(ipOf[roaster]), hint: 'Es el ClientAddress de esa ráfaga, sin el prefijo ::ffff:.' },
    { q: '¿Cuántas cuentas de servicio distintas pidió con RC4?', ok: num(n), hint: 'Cuenta los ServiceName distintos de sus eventos con TicketEncryptionType 0x17.' },
    { q: '¿Qué cuenta de servicio usó después desde su equipo?', ok: user(cracked), hint: 'Busca un 4624 de tipo 3 cuya IpAddress sea la del atacante: una cuenta de servicio no debería entrar desde un puesto de usuario.' }];
  if (d >= 3) q.push({ q: '¿Qué cuenta usa RC4 de forma habitual y es un falso positivo?', ok: user(legacy), hint: 'También pide 0x17, pero siempre el mismo servicio y repartido durante todo el día.' });
  if (d >= 4) q.push({ q: '¿Qué cuenta tiene desactivada la preautenticación de Kerberos?', ok: user(noPre), hint: 'Mira los 4768: uno tiene PreAuthType=0.' });
  return { kind: 'kerb', d, facts: { roaster, ip: ipOf[roaster], n, cracked, legacy, noPre }, title: 'Demasiados tiques de servicio', intro: `El controlador de dominio de ${dom} registra un pico de peticiones Kerberos. Tienes sus eventos 4768, 4769 y 4624 del día.`,
    files: [{ name: 'dc01-security.log', text: ev.map(x => x.l).join('\n') }], questions: q };
}

/* ---------- GRC: registro de riesgos ---------- */
function risk(seed, o = {}) {
  const d = D(o), ASSETS = [['Portal de clientes', 'Inyección en formulario'], ['Correo corporativo', 'Phishing con robo de credenciales'], ['ERP financiero', 'Acceso indebido de un empleado'], ['Copias de seguridad', 'Cifrado por ransomware'], ['Portátiles', 'Robo o pérdida'], ['Base de datos de nóminas', 'Fuga de datos personales'], ['VPN', 'Vulnerabilidad sin parchear'], ['Proveedor de hosting', 'Caída prolongada del servicio'], ['Repositorio de código', 'Secreto publicado'], ['Centralita', 'Fraude telefónico'], ['Web corporativa', 'Denegación de servicio'], ['Directorio activo', 'Compromiso de cuenta privilegiada'], ['Almacén de documentos', 'Borrado accidental']];
  const uniqMax = a => { const m = Math.max(...a); return a.filter(x => x === m).length === 1; };
  for (let att = 0; att < 400; att++) {
    const k = kit(seed + att * 7919), nR = 5 + d * 2, T = k.pick([6, 8, 9]);
    const rows = k.shuffle(ASSETS).slice(0, nR).map((a, i) => { const pi = k.int(2, 5), ii = k.int(2, 5), pr = k.int(1, pi), ir = k.int(1, ii), aro = k.int(1, 6), aro2 = k.int(0, aro - 1);
      return { id: `R-${String(i + 1).padStart(2, '0')}`, a: a[0], th: a[1], pi, ii, pr, ir, sle: k.int(2, 60) * 1000, aro, aro2, cost: k.int(1, 30) * 1000 }; });
    const inh = rows.map(r => r.pi * r.ii), red = rows.map(r => r.pi * r.ii - r.pr * r.ir), ale = rows.map(r => r.sle * r.aro), net = rows.map(r => r.sle * (r.aro - r.aro2) - r.cost);
    if (!uniqMax(inh) || !uniqMax(red) || !uniqMax(ale) || !uniqMax(net)) continue;
    const top = a => rows[a.indexOf(Math.max(...a))], over = rows.filter(r => r.pr * r.ir > T).length;
    const head = `id;activo;amenaza;prob_inherente;impacto_inherente;prob_residual;impacto_residual${d >= 3 ? ';SLE_eur;ARO' : ''}${d >= 4 ? ';coste_control_eur;ARO_con_control' : ''}`;
    const q = [
      { q: '¿Qué riesgo tiene el mayor nivel inherente? (id)', ok: same(top(inh).id), hint: 'Nivel = probabilidad × impacto, con los valores inherentes.' },
      { q: `¿Cuántos riesgos siguen por encima del apetito (${T}) tras los controles?`, ok: num(over), hint: `Calcula probabilidad × impacto residual y cuenta los que superan ${T}.` },
      { q: '¿En qué riesgo han reducido más el nivel los controles? (id)', ok: same(top(red).id), hint: 'Resta el nivel residual al inherente en cada fila.' }];
    if (d >= 3) q.push({ q: '¿Qué riesgo tiene la mayor pérdida anual esperada (ALE)? (id)', ok: same(top(ale).id), hint: 'ALE = SLE × ARO.' }, { q: '¿Cuánto vale ese ALE en euros?', ok: num(Math.max(...ale)), hint: 'Multiplica su SLE por su ARO.' });
    if (d >= 4) q.push({ q: '¿En qué riesgo compensa más invertir en el control propuesto? (id)', ok: same(top(net).id), hint: 'Beneficio neto = SLE × (ARO − ARO con control) − coste del control.' });
    return { kind: 'risk', d, facts: { top: top(inh).id, over, red: top(red).id, T }, title: 'Revisión del registro de riesgos', intro: `Comité de seguridad de una empresa mediana. Escala de 1 a 5 en probabilidad e impacto; el apetito de riesgo aprobado es ${T}. Te piden conclusiones antes de la reunión.`,
      files: [{ name: 'registro-riesgos.csv', text: [head, ...rows.map(r => `${r.id};${r.a};${r.th};${r.pi};${r.ii};${r.pr};${r.ir}${d >= 3 ? `;${r.sle};${r.aro}` : ''}${d >= 4 ? `;${r.cost};${r.aro2}` : ''}`)].join('\n') }], questions: q };
  }
  return null;
}

/* ---------- Detección: medir una regla contra eventos de creación de procesos ---------- */
function detect(seed, o = {}) {
  const k = kit(seed), d = D(o), PS = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', b64 = () => Array.from({ length: k.int(28, 44) }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[k.int(0, 61)]).join('') + '==';
  const ws = Array.from({ length: 6 + d * 3 }, () => `WS-${String(k.int(10, 899)).padStart(3, '0')}`).filter((x, i, a) => a.indexOf(x) === i), victim = ws[0], vUser = k.pick(['a.gomez', 'l.prieto', 'm.santos', 'r.blanco']);
  const parent = k.pick(['WINWORD.EXE', 'EXCEL.EXE', 'OUTLOOK.EXE']), a = d >= 2 ? k.int(2, 3) : 1, b = k.int(4, 7) + d * 2, m = d >= 3 ? k.int(2, 4) : 0;
  const ev = [], e = (s, host, usr, par, img, orig, cmd) => ev.push({ s, l: `${DAY}T${k.hms(s)}Z EventID=1 host=${host} user=${usr} parent=${par} image=${img} original=${orig} cmd="${cmd}"` });
  const users = ['c.rey', 'p.luna', 'j.soto', 'n.gil', 'e.cano'];
  for (let i = 0; i < 26 * d; i++) { const h = k.pick(ws), s = k.int(7 * 3600, 19 * 3600), c = k.pick([
    ['explorer.exe', PS, 'PowerShell.EXE', 'powershell.exe -File C:\\Scripts\\inventario.ps1'], ['explorer.exe', 'C:\\Windows\\System32\\cmd.exe', 'Cmd.Exe', 'cmd.exe /c ipconfig /all'],
    ['svchost.exe', 'C:\\Windows\\System32\\taskhostw.exe', 'taskhostw.exe', 'taskhostw.exe'], ['explorer.exe', 'C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE', 'WinWord.exe', 'WINWORD.EXE /n informe.docx'],
    ['WINWORD.EXE', 'C:\\Windows\\splwow64.exe', 'splwow64.exe', 'splwow64.exe 8192'], ['services.exe', PS, 'PowerShell.EXE', 'powershell.exe -ExecutionPolicy Bypass -File C:\\ProgramData\\agente\\check.ps1'],
    ['explorer.exe', 'C:\\Windows\\System32\\notepad.exe', 'NOTEPAD.EXE', 'notepad.exe notas.txt']]); e(s, h, k.pick(users), c[0], c[1], c[2], c[3]); }
  for (let i = 0; i < b; i++) e(k.int(1 * 3600, 5 * 3600), k.pick(ws), 'SYSTEM', 'CcmExec.exe', PS, 'PowerShell.EXE', `powershell.exe -NoProfile -ExecutionPolicy Bypass -enc ${b64()}`);
  let t = k.int(10, 16) * 3600 + k.int(0, 3000);
  for (let i = 0; i < a; i++) { t += k.int(3, 90); e(t, victim, vUser, parent, PS, 'PowerShell.EXE', `powershell.exe -nop -w hidden -enc ${b64()}`); }
  for (let i = 0; i < m; i++) { t += k.int(20, 300); if (i % 2) e(t, victim, vUser, 'powershell.exe', PS, 'PowerShell.EXE', `powershell.exe -nop -w hidden -EncodedCommand ${b64()}`); else e(t, victim, vUser, 'powershell.exe', 'C:\\Users\\Public\\svchost32.exe', 'PowerShell.EXE', `svchost32.exe -nop -w hidden -enc ${b64()}`); }
  ev.sort((x, y) => x.s - y.s);
  const rule = `title: PowerShell con comando codificado\nstatus: experimental\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection:\n    Image|endswith: '\\powershell.exe'\n    CommandLine|contains: ' -enc '\n  condition: selection\nlevel: high`;
  const q = [
    { q: '¿Cuántos eventos del log disparan la regla?', ok: num(a + b), hint: 'Tienen que cumplirse las dos condiciones: la imagen termina en \\powershell.exe y la línea de comandos contiene « -enc » con espacios.' },
    { q: '¿Cuántos de ellos son falsos positivos?', ok: num(b), hint: 'Los despliegues de SCCM son legítimos: su proceso padre es CcmExec.exe.' },
    { q: '¿Qué equipo está comprometido?', ok: same(victim), hint: 'Es el host de las alertas que no vienen de SCCM.' },
    { q: '¿Qué proceso padre lanza el PowerShell malicioso?', ok: v => norm(v).replace(/\.exe$/, '') === parent.toLowerCase().replace('.exe', ''), hint: 'Una aplicación de ofimática no debería lanzar PowerShell.' }];
  if (d >= 3) q.push({ q: '¿Cuántas ejecuciones maliciosas en ese equipo se le escapan a la regla?', ok: num(m), hint: 'Mira qué más ejecuta ese usuario después: un binario renombrado y otra forma de escribir el parámetro.' });
  if (d >= 4) q.push({ q: '¿Qué campo del evento permitiría cazarlas aunque renombren el binario?', ok: v => /original/.test(norm(v)), hint: 'Uno de los campos conserva el nombre con el que se compiló el ejecutable.' });
  return { kind: 'detect', d, facts: { vUser, victim, parent, fires: a + b, fp: b, missed: m }, title: 'Afinar una detección antes de activarla', intro: 'Quieres poner en producción esta regla Sigma. La pruebas contra un día de eventos de creación de procesos. El equipo de sistemas despliega software con SCCM, cuyo proceso es CcmExec.exe.',
    files: [{ name: 'regla.yml', text: rule }, { name: 'process-creation.log', text: ev.map(x => x.l).join('\n') }], questions: q };
}

/* ---------- Fundamentos: MTTD, MTTR y SLA ---------- */
function sla(seed, o = {}) {
  const d = D(o), LIM = { 'crítica': 60, alta: 240, media: 480 }, fmt = m => `${DAY.slice(0, 8)}${String(14 + Math.floor(m / 1440)).padStart(2, '0')} ${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  for (let att = 0; att < 300; att++) {
    const k = kit(seed + att * 104729), n = 4 + d * 2;
    const rows = Array.from({ length: n }, (_, i) => { const start = d >= 4 ? k.int(18 * 60, 30 * 60) : k.int(6 * 60, 16 * 60), sev = k.pick(['crítica', 'alta', 'alta', 'media', 'media']);
      return { id: `INC-${1040 + i}`, sev, start, det: k.int(3, 95), res: k.int(20, sev === 'crítica' ? 130 : sev === 'alta' ? 380 : 620), fp: d >= 3 && i > 0 && k.r() < .25 }; });
    const valid = rows.filter(r => !r.fp), v = valid.length; if (v < 3) continue;
    valid[0].det += (v - valid.reduce((a, r) => a + r.det, 0) % v) % v; valid[0].res += (v - valid.reduce((a, r) => a + r.res, 0) % v) % v;
    const dets = valid.map(r => r.det); if (dets.filter(x => x === Math.max(...dets)).length !== 1) continue;
    const mttd = valid.reduce((a, r) => a + r.det, 0) / v, mttr = valid.reduce((a, r) => a + r.res, 0) / v, breach = valid.filter(r => r.res > LIM[r.sev]).length, slow = valid[dets.indexOf(Math.max(...dets))];
    const q = [
      { q: '¿Cuál es el MTTD en minutos?', ok: num(mttd), hint: `Media de (detectado − ocurrido)${d >= 3 ? ', sin contar los falsos positivos' : ''}.` },
      { q: '¿Cuál es el MTTR en minutos?', ok: num(mttr), hint: `Media de (resuelto − detectado)${d >= 3 ? ', sin contar los falsos positivos' : ''}.` },
      { q: '¿Cuántos incidentes incumplen su SLA de resolución?', ok: num(breach), hint: 'Compara (resuelto − detectado) con el límite de su severidad: crítica 60, alta 240, media 480 minutos.' }];
    if (d >= 2) q.push({ q: '¿Qué incidente tardó más en detectarse? (id)', ok: same(slow.id), hint: 'Es el de mayor diferencia entre ocurrido y detectado.' });
    return { kind: 'sla', d, facts: { mttd, mttr, breach, slow: slow.id }, title: 'Informe mensual del SOC', intro: `Te piden las métricas de la semana. SLA de resolución desde la detección: crítica 60 min, alta 240 min, media 480 min.${d >= 3 ? ' Los falsos positivos no entran en las métricas.' : ''}`,
      files: [{ name: 'incidentes.csv', text: ['id;severidad;ocurrido;detectado;resuelto;clasificacion', ...rows.map(r => `${r.id};${r.sev};${fmt(r.start)};${fmt(r.start + r.det)};${fmt(r.start + r.det + r.res)};${r.fp ? 'falso positivo' : 'incidente'}`)].join('\n') }], questions: q };
  }
  return null;
}

/* ---------- Informes: línea de tiempo con fuentes en distintas zonas horarias ---------- */
function timeline(seed, o = {}) {
  const k = kit(seed), d = D(o), host = `WS-${k.int(100, 899)}`, usr = k.pick(['a.gomez', 'l.prieto', 'm.santos']), c2 = k.pub(), srv = k.pick(['fs01', 'srv-app02', 'db-prod-03']);
  const SRC = { mail: ['Pasarela de correo', 2], proxy: ['Proxy web', -5], edr: ['EDR del puesto', 1], fw: ['Cortafuegos', 0], srv: [`auth.log de ${srv}`, 0] };
  const drift = {}; if (d >= 3) drift.proxy = k.pick([4, 7, 9, 12]); if (d >= 4) drift.srv = -k.pick([3, 5, 8]);
  const chain = [['mail', `Entregado a ${usr}@ejemplo.test un correo con asunto «Factura pendiente» y un enlace`], ['proxy', `${host} descarga factura_${k.int(1000, 9999)}.docm desde un dominio registrado hace 2 días`], ['edr', `WINWORD.EXE lanza powershell.exe con un comando codificado en ${host}`], ['fw', `${host} abre una conexión saliente a ${c2}:443`],
    ...(d >= 2 ? [['srv', `Inicio de sesión aceptado de ${usr} desde ${host}`]] : []), ...(d >= 3 ? [['srv', `${usr} crea /tmp/.cache/sync.sh y lo añade a cron`]] : []), ...(d >= 4 ? [['fw', `${srv} envía 480 MB a ${c2}:443`]] : []), ['edr', `El analista aísla ${host} de la red`]];
  let t = d >= 4 ? 22 * 60 + k.int(20, 50) : k.int(8 * 60, 15 * 60); const ids = k.shuffle(chain.map((_, i) => `E${i + 1}`));
  const evs = chain.map((c, i) => { if (i) t += k.int(2, i === chain.length - 1 ? 55 : 18); return { id: ids[i], src: c[0], txt: c[1], utc: t }; });
  const show = e => { const m = e.utc + SRC[e.src][1] * 60 + (drift[e.src] || 0), day = 14 + Math.floor(m / 1440), mm = ((m % 1440) + 1440) % 1440; return `${DAY.slice(0, 8)}${String(day).padStart(2, '0')} ${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`; };
  const tz = n => `UTC${n === 0 ? '' : (n > 0 ? '+' : '') + n}`, hm = m => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((m % 1440) + 1440) % 1440 % 60).padStart(2, '0')}`;
  const text = Object.keys(SRC).filter(s => evs.some(e => e.src === s)).map(s => `## ${SRC[s][0]} · horas en ${tz(SRC[s][1])}${drift[s] ? ` · reloj ${drift[s] > 0 ? 'adelantado' : 'atrasado'} ${Math.abs(drift[s])} min respecto a la hora real` : ''}\n` + k.shuffle(evs.filter(e => e.src === s)).map(e => `${e.id}  ${show(e)}  ${e.txt}`).join('\n')).join('\n\n');
  const exec = evs.find(e => /powershell/.test(e.txt)), first = evs[0], last = evs[evs.length - 1];
  const q = [
    { q: 'Escribe los identificadores en orden cronológico real (separados por comas)', ok: list(evs.map(e => e.id)), hint: 'Pasa todas las horas a UTC antes de ordenar: resta el desfase de cada fuente.' },
    { q: '¿A qué hora UTC se ejecutó el PowerShell? (HH:MM)', ok: same(hm(exec.utc)), hint: 'El EDR está en UTC+1: réstale una hora.' },
    { q: '¿Cuántos minutos pasan entre el primer evento y el aislamiento?', ok: num(last.utc - first.utc), hint: 'Con las dos horas ya en UTC, resta.' }];
  if (d >= 3) q.push({ q: '¿A qué hora UTC real ocurrió la descarga del documento? (HH:MM)', ok: same(hm(evs[1].utc)), hint: 'Corrige primero el desfase del reloj del proxy y después su zona horaria.' });
  return { kind: 'timeline', d, facts: { host, usr, c2, srv, dl: hm(evs[1].utc), order: evs.map(e => e.id).join(','), exec: hm(exec.utc), mins: last.utc - first.utc }, title: 'Reconstruir la línea de tiempo', intro: 'Tienes las evidencias de un incidente, cada una con la hora de su fuente. Antes de escribir el informe hay que ponerlas todas en UTC y en orden.',
    files: [{ name: 'evidencias.txt', text }], questions: q };
}

/* ---------- Cumplimiento: revisión de accesos antes de una auditoría ---------- */
function audit(seed, o = {}) {
  const d = D(o), AUD = Date.UTC(2026, 10, 30), date = days => new Date(AUD - days * 864e5).toISOString().slice(0, 10);
  const NAMES = ['a.ruiz', 'b.soler', 'c.vidal', 'd.ortega', 'e.pons', 'f.marin', 'g.luna', 'h.rey', 'i.cano', 'j.gil', 'k.mora', 'l.vega', 'm.rubio', 'n.sanz', 'o.diaz', 'p.cruz', 'q.leon', 'r.pena', 's.rios', 't.nieto', 'u.bravo', 'v.lara', 'w.soto', 'x.mena'];
  for (let att = 0; att < 300; att++) {
    const k = kit(seed + att * 15485863), n = 8 + d * 4, names = k.shuffle(NAMES).slice(0, n), sodI = k.int(0, n - 1);
    const rows = names.map((u, i) => { const baja = k.r() < .22, admin = k.r() < .25;
      const perms = k.shuffle(['crear_proveedor', 'aprobar_pago', 'consultar_facturas', 'editar_pedidos', 'ver_informes']).slice(0, k.int(1, 3));
      return { u, dep: k.pick(['Finanzas', 'Sistemas', 'Ventas', 'RRHH', 'Operaciones']), rrhh: baja ? 'baja' : 'activo', cuenta: baja ? (k.r() < .45 ? 'activa' : 'desactivada') : 'activa', rev: k.int(5, 170), mfa: admin ? (k.r() < .4 ? 'no' : 'si') : k.pick(['si', 'si', 'no']), rol: admin ? 'admin' : 'usuario', perms, tipo: 'persona', resp: '' }; });
    rows.forEach((r, i) => { const both = r.perms.includes('crear_proveedor') && r.perms.includes('aprobar_pago'); if (i === sodI && !both) r.perms = ['crear_proveedor', 'aprobar_pago']; if (i !== sodI && both) r.perms = r.perms.filter(p => p !== 'aprobar_pago'); });
    rows[sodI].rrhh = 'activo'; rows[sodI].cuenta = 'activa';
    if (d >= 4) for (let i = 0; i < 5; i++) rows.push({ u: `svc_${k.pick(['backup', 'erp', 'web', 'bi', 'mail', 'crm'])}${i + 1}`, dep: 'Sistemas', rrhh: 'n/a', cuenta: 'activa', rev: k.int(5, 80), mfa: 'n/a', rol: 'usuario', perms: ['ver_informes'], tipo: 'servicio', resp: k.r() < .5 ? k.pick(names) : '' });
    const people = rows.filter(r => r.tipo === 'persona'), leavers = people.filter(r => r.rrhh === 'baja' && r.cuenta === 'activa').length, overdue = people.filter(r => r.cuenta === 'activa' && r.rev > 90).length, noMfa = people.filter(r => r.rol === 'admin' && r.cuenta === 'activa' && r.mfa === 'no').length, orphan = rows.filter(r => r.tipo === 'servicio' && !r.resp).length;
    if (!leavers || !overdue) continue;
    const q = [
      { q: '¿Cuántas personas que ya son baja en RR. HH. conservan la cuenta activa?', ok: num(leavers), hint: 'Filtra estado_rrhh = baja y cuenta = activa.' },
      { q: '¿Cuántas cuentas activas de personas llevan más de 90 días sin revisar?', ok: num(overdue), hint: `Fecha de auditoría: ${date(0)}. Hace 90 días era ${date(90)}: cuentan las revisiones anteriores a esa fecha.` },
      { q: '¿Cuántos administradores con cuenta activa no tienen MFA?', ok: num(noMfa), hint: 'Filtra rol = admin, cuenta = activa y mfa = no.' }];
    if (d >= 3) q.push({ q: '¿Qué usuario incumple la segregación de funciones?', ok: user(rows[sodI].u), hint: 'Nadie debería poder crear un proveedor y aprobarle un pago.' });
    if (d >= 4) q.push({ q: '¿Cuántas cuentas de servicio no tienen responsable asignado?', ok: num(orphan), hint: 'Filtra tipo = servicio con el campo responsable vacío.' });
    const head = `usuario;departamento;estado_rrhh;cuenta;ultima_revision;mfa;rol${d >= 3 ? ';permisos' : ''}${d >= 4 ? ';tipo;responsable' : ''}`;
    return { kind: 'audit', d, facts: { leavers, overdue, noMfa, sod: rows[sodI].u, orphan }, title: 'Revisión de accesos antes de la auditoría', intro: `Auditoría interna el ${date(0)}. La política exige: desactivar las cuentas de las bajas, revisar cada cuenta al menos cada 90 días y MFA en todos los administradores.${d >= 3 ? ' Además, nadie puede crear proveedores y aprobar pagos a la vez.' : ''}${d >= 4 ? ' Las cuentas de servicio están exentas de MFA, pero deben tener un responsable.' : ''}`,
      files: [{ name: 'accesos.csv', text: [head, ...k.shuffle(rows).map(r => `${r.u};${r.dep};${r.rrhh};${r.cuenta};${date(r.rev)};${r.mfa};${r.rol}${d >= 3 ? `;${r.perms.join('|')}` : ''}${d >= 4 ? `;${r.tipo};${r.resp}` : ''}`)].join('\n') }], questions: q };
  }
  return null;
}

/* ---------- Informática básica: leer la salida de tres comandos ---------- */
function zero(seed, o = {}) {
  const k = kit(seed), d = D(o), net = `192.168.${k.int(0, 60)}`, ip = `${net}.${k.int(20, 200)}`, gw = `${net}.${k.pick([1, 254])}`, me = k.pick(['ana', 'marc', 'nora', 'leo']), all = ['firefox', 'code', 'mysqld', 'nginx', 'python3', 'sshd', 'cron', 'bash', 'gnome-shell', 'dockerd'];
  const ps = k.shuffle(all).slice(0, 5 + d).map((n, i) => ({ n, pid: k.int(300, 9000) + i, u: /mysqld|nginx/.test(n) ? n.replace('d', '') : /sshd|cron|dockerd/.test(n) ? 'root' : me, mem: k.int(5, 90) / 10 })); const top = k.pick(ps); top.mem = k.int(120, 380) / 10;
  const fs = k.shuffle(['notas.txt', 'copia.sh', 'clientes.csv', 'foto.png', 'claves.txt', 'informe.pdf', 'backup.tar', 'lista.md']).slice(0, 4 + d), openI = k.int(0, fs.length - 1), scr = fs.findIndex((f, i) => i !== openI), rows = fs.map((f, i) => ({ f, p: i === openI ? '-rw-rw-rw-' : i === scr ? '-rwxr-x---' : k.pick(['-rw-r-----', '-rw-------', '-rw-r--r--']), o: k.pick([me, me, 'root']), s: k.int(200, 90000) }));
  const srv = k.pick([['22', 'sshd'], ['3306', 'mysqld'], ['8080', 'python3']]), docker = `172.17.0.1`;
  const text = `$ ip -4 -br addr\nlo               UNKNOWN        127.0.0.1/8\neth0             UP             ${ip}/24\n${d >= 2 ? `docker0          DOWN           ${docker}/16\n` : ''}$ ip route show default\ndefault via ${gw} dev eth0\n\n$ ps -eo pid,user,%mem,comm\n  PID USER     %MEM COMMAND\n${ps.map(p => `${String(p.pid).padStart(5)} ${p.u.padEnd(8)} ${p.mem.toFixed(1).padStart(4)} ${p.n}`).join('\n')}\n\n$ ls -l\n${rows.map(r => `${r.p} 1 ${r.o.padEnd(5)} equipo ${String(r.s).padStart(6)} ${r.f}`).join('\n')}${d >= 3 ? `\n\n$ sudo ss -tlnp\nState  Local Address:Port  Process\nLISTEN 127.0.0.1:631       cupsd\nLISTEN 0.0.0.0:${srv[0].padEnd(12)} ${srv[1]}` : ''}`;
  const q = [{ q: '¿Qué IP tiene este equipo en su red?', ok: ipIs(ip), hint: '127.0.0.1 es el propio equipo hablando consigo mismo. Busca la interfaz que está UP.' }, { q: '¿Cuál es su puerta de enlace?', ok: ipIs(gw), hint: 'Es la dirección que sigue a «default via».' }, { q: '¿Qué programa usa más memoria?', ok: same(top.n), hint: 'Compara la columna %MEM.' }, { q: '¿Qué archivo puede modificar cualquier usuario?', ok: same(fs[openI]), hint: 'Mira el último grupo de tres letras: busca una w.' }];
  if (d >= 3) q.push({ q: '¿Qué puerto está abierto a toda la red?', ok: num(+srv[0]), hint: '127.0.0.1 solo atiende al propio equipo; 0.0.0.0 atiende a cualquiera.' });
  if (d >= 4) q.push({ q: 'Escribe en números los permisos de -rwxr-x---', ok: num(750), hint: 'r vale 4, w vale 2 y x vale 1. Suma cada grupo.' });
  return { kind: 'zero', d, facts: { ip, gw, top: top.n, open: fs[openI] }, title: 'Conoce este equipo', intro: 'Alguien te pasa la salida de unos comandos básicos y te pregunta por su equipo.', files: [{ name: 'salida.txt', text }], questions: q };
}

export const GEN2 = { zero, cloudtrail, flow, nmap, kerb, risk, detect, sla, timeline, audit };
export const NAMES2 = { zero: 'Leer la salida de un equipo', cloudtrail: 'Clave comprometida en CloudTrail', flow: 'Escaneo y exfiltración en el cortafuegos', nmap: 'Lectura de un escaneo nmap', kerb: 'Kerberoasting en eventos 4769', risk: 'Registro de riesgos', detect: 'Afinar una regla de detección', sla: 'Métricas del SOC', timeline: 'Línea de tiempo en UTC', audit: 'Revisión de accesos' };
export const BY_MOD2 = { m0: ['zero'], m1: ['sla'], m3: ['flow'], m6: ['timeline'], m8: ['detect'], m9: ['cloudtrail'], m10: ['nmap'], m11: ['web'], m12: ['kerb'], m13: ['risk'], m14: ['audit'] };
