// Estrutura fiel aos dados de exemplo do banco escola_db.
// Em produção, estes arrays serão substituídos pelas respostas da API/backend.
const pessoas = [
  {id_pessoa:1,nome:'Ana Clara Silva',email:'ana@gmail.com',telefone:'11988887777',cpf:'12345678901',data_nascimento:'2005-03-15',tipo_pessoa:'aluno',numero_matricula:'2026001',curso:'Desenvolvimento de Sistemas',turma:1},
  {id_pessoa:2,nome:'Pedro Henrique',email:'pedro@gmail.com',telefone:'11977776666',cpf:'23456789012',data_nascimento:'2004-07-20',tipo_pessoa:'aluno',numero_matricula:'2026002',curso:'Informática',turma:2},
  {id_pessoa:3,nome:'Marcos Oliveira',email:'marcos@gmail.com',telefone:'11966665555',cpf:'34567890123',data_nascimento:'1985-10-10',tipo_pessoa:'funcionario',nif:'NIF1001',cargo:'Coordenador'},
  {id_pessoa:4,nome:'Julia Santos',email:'julia@gmail.com',telefone:'11955554444',cpf:'45678901234',data_nascimento:'1998-12-05',tipo_pessoa:'visitante',motivo_visita:'Reunião com a coordenação'}
];
const acessos = [
  {id_acesso:1,id_pessoa:1,data_acesso:'2026-11-26',hora_acesso:'07:20:00',tipo_acesso:'entrada'},
  {id_acesso:2,id_pessoa:1,data_acesso:'2026-11-26',hora_acesso:'11:35:00',tipo_acesso:'saida'},
  {id_acesso:3,id_pessoa:2,data_acesso:'2026-11-26',hora_acesso:'12:50:00',tipo_acesso:'entrada'},
  {id_acesso:4,id_pessoa:3,data_acesso:'2026-11-26',hora_acesso:'07:00:00',tipo_acesso:'entrada'},
  {id_acesso:5,id_pessoa:4,data_acesso:'2026-11-26',hora_acesso:'09:30:00',tipo_acesso:'entrada'},
  {id_acesso:6,id_pessoa:4,data_acesso:'2026-11-26',hora_acesso:'10:15:00',tipo_acesso:'saida'}
];
let nextAccessId = 7;
const dataReferencia = '2026-11-26';
const $ = id => document.getElementById(id);
const tipoLabel = tipo => ({aluno:'Aluno',funcionario:'Funcionário',visitante:'Visitante'}[tipo] || tipo);
const dataBR = iso => iso.split('-').reverse().join('/');
const horaBR = time => time.slice(0,5);
function pessoaPorId(id){ return pessoas.find(p => p.id_pessoa === Number(id)); }
function ultimoAcessoPorPessoa(){
  const map = new Map();
  [...acessos].sort((a,b)=>a.data_acesso.localeCompare(b.data_acesso)||a.hora_acesso.localeCompare(b.hora_acesso)||a.id_acesso-b.id_acesso)
    .forEach(a=>map.set(a.id_pessoa,a));
  return map;
}
function statusPessoa(id){
  const last = ultimoAcessoPorPessoa().get(id);
  return last?.tipo_acesso === 'entrada' ? 'inside' : 'outside';
}
function identificacao(p){
  if(p.tipo_pessoa==='aluno') return `Matrícula ${p.numero_matricula}`;
  if(p.tipo_pessoa==='funcionario') return `${p.nif} · ${p.cargo}`;
  return p.motivo_visita || 'Visitante';
}
function detalhePessoa(p){
  if(p.tipo_pessoa==='aluno') return `${p.curso} · Turma ${p.turma} · Matrícula ${p.numero_matricula}`;
  if(p.tipo_pessoa==='funcionario') return `${p.nif} · ${p.cargo || 'Funcionário'}`;
  return `Visitante · ${p.motivo_visita || 'Motivo não informado'}`;
}
function initials(nome){return nome.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

function renderStats(){
  const registros = acessos.filter(a=>a.data_acesso===dataReferencia);
  const latest = ultimoAcessoPorPessoa();
  const dentro = pessoas.filter(p=>latest.get(p.id_pessoa)?.tipo_acesso==='entrada');
  $('inside-count').textContent=dentro.length;
  $('entries-count').textContent=registros.filter(a=>a.tipo_acesso==='entrada').length;
  $('exits-count').textContent=registros.filter(a=>a.tipo_acesso==='saida').length;
  $('circulation-count').textContent=new Set(registros.map(a=>a.id_pessoa)).size;
  const counts={aluno:0,funcionario:0,visitante:0};
  dentro.forEach(p=>counts[p.tipo_pessoa]++);
  $('inside-students').textContent=counts.aluno;
  $('inside-staff').textContent=counts.funcionario;
  $('inside-visitors').textContent=counts.visitante;
  const total=Math.max(dentro.length,1);
  $('bar-students').style.width=`${counts.aluno/total*100}%`;
  $('bar-staff').style.width=`${counts.funcionario/total*100}%`;
  $('bar-visitors').style.width=`${counts.visitante/total*100}%`;
}
function renderTable(){
  const search=$('search-input').value.trim().toLocaleLowerCase('pt-BR');
  const category=$('type-filter').value, direction=$('direction-filter').value;
  const rows=[...acessos].sort((a,b)=>b.id_acesso-a.id_acesso).filter(a=>{
    const p=pessoaPorId(a.id_pessoa);
    return p && p.nome.toLocaleLowerCase('pt-BR').includes(search) &&
      (category==='todos'||p.tipo_pessoa===category) &&
      (direction==='todos'||a.tipo_acesso===direction);
  });
  $('movement-table').innerHTML=rows.map(a=>{
    const p=pessoaPorId(a.id_pessoa), inside=statusPessoa(p.id_pessoa)==='inside';
    const dirClass=a.tipo_acesso==='entrada'?'entrada':'saida';
    return `<tr>
      <td><div class="person-cell"><div class="person-avatar">${initials(p.nome)}</div><div><div class="person-name">${escapeHTML(p.nome)}</div><div class="person-id">ID pessoa: ${p.id_pessoa}</div></div></div></td>
      <td><span class="type-tag ${p.tipo_pessoa}">${tipoLabel(p.tipo_pessoa)}</span></td>
      <td>${escapeHTML(identificacao(p))}</td>
      <td><span class="direction-tag ${dirClass}">${a.tipo_acesso==='entrada'?'↓ Entrada':'↑ Saída'}</span></td>
      <td>${dataBR(a.data_acesso)} · ${horaBR(a.hora_acesso)}</td>
      <td><span class="status-tag ${inside?'inside':'outside'}">${inside?'Dentro':'Fora'}</span></td>
    </tr>`;
  }).join('');
  $('empty-state').hidden=rows.length>0;
  $('results-count').textContent=`${rows.length} ${rows.length===1?'registro':'registros'}`;
}
function renderPeople(){
  $('people-total').textContent=`${pessoas.length} cadastros`;
  $('people-grid').innerHTML=pessoas.map(p=>`<article class="person-card">
    <div class="person-avatar">${initials(p.nome)}</div>
    <div><strong>${escapeHTML(p.nome)}</strong><p>${escapeHTML(detalhePessoa(p))}<br>CPF: ${p.cpf.slice(0,3)}.***.***-${p.cpf.slice(-2)}</p><span class="type-tag ${p.tipo_pessoa}">${tipoLabel(p.tipo_pessoa)}</span></div>
  </article>`).join('');
}
function renderSelect(){
  $('person-select').innerHTML='<option value="">Selecione uma pessoa</option>'+pessoas.map(p=>`<option value="${p.id_pessoa}">${escapeHTML(p.nome)} — ${tipoLabel(p.tipo_pessoa)}</option>`).join('');
}
function render(){renderStats();renderTable();renderPeople();}
$('reference-date').textContent=dataBR(dataReferencia);
$('access-form').addEventListener('submit',event=>{
  event.preventDefault();
  const id=Number($('person-select').value), tipo=$('movement-direction').value, pessoa=pessoaPorId(id);
  if(!pessoa)return;
  const last=ultimoAcessoPorPessoa().get(id);
  if(last && last.tipo_acesso===tipo){
    $('form-feedback').textContent=tipo==='entrada'?'Esta pessoa já consta como dentro da escola.':'Esta pessoa já consta como fora da escola.';
    $('form-feedback').style.color='#c47a35';return;
  }
  const date=dataReferencia; // mantém a data da base de demonstração
  // Como os registros de exemplo são de 26/11/2026, acrescenta o novo acesso
  // um minuto após o último horário para preservar a ordem cronológica da demonstração.
  const ultimoHorario = acessos.filter(a=>a.data_acesso===date).map(a=>a.hora_acesso).sort().at(-1) || '00:00:00';
  const [hh,mm,ss]=ultimoHorario.split(':').map(Number);
  const proximo=new Date(2000,0,1,hh,mm,ss+60);
  const time=[proximo.getHours(),proximo.getMinutes(),proximo.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':');
  acessos.push({id_acesso:nextAccessId++,id_pessoa:id,data_acesso:date,hora_acesso:time,tipo_acesso:tipo});
  $('form-feedback').textContent=`${tipo==='entrada'?'Entrada':'Saída'} registrada para ${pessoa.nome}.`;
  $('form-feedback').style.color='#23956d';
  $('access-form').reset();render();
});
['search-input','type-filter','direction-filter'].forEach(id=>$(id).addEventListener(id==='search-input'?'input':'change',renderTable));
renderSelect();render();
