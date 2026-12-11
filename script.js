(function(){
  var KEY="trackgen:data", data=[], editId=null, confirmId=null;
  var $=function(i){return document.getElementById(i)};
  var seed=[
    {id:1,nama:"Keliling Taman Kota",tgl:"2026-12-08",kat:"Santai",jarak:3.2,durasi:42,cat:"Pagi yang sejuk."},
    {id:2,nama:"Jalan Cepat Kampus",tgl:"2026-12-09",kat:"Cepat",jarak:4.5,durasi:48,cat:"Target pace naik."},
    {id:3,nama:"Sore bareng geng",tgl:"2026-12-10",kat:"Bareng Teman",jarak:2.1,durasi:30,cat:"Sambil ngobrol."}
  ];
  function load(){
    try{var r=localStorage.getItem(KEY);data=r?JSON.parse(r):seed.slice()}catch(e){data=seed.slice()}
    if(!Array.isArray(data))data=seed.slice();
  }
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function fmtDate(d){if(!d)return "-";var p=d.split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:d}
  var icons={"Santai":"🚶","Cepat":"⚡","Bareng Teman":"👯","Tantangan":"🏔️"};

  function renderStats(){
    var km=data.reduce(function(a,b){return a+b.jarak},0), mn=data.reduce(function(a,b){return a+b.durasi},0);
    var steps=Math.round(km*1312);
    $("stats").innerHTML=
      '<div class="stat"><b>'+data.length+'</b><small>Total sesi</small></div>'+
      '<div class="stat"><b>'+km.toFixed(1)+' km</b><small>Total jarak</small></div>'+
      '<div class="stat"><b>'+mn+' mnt</b><small>Total durasi</small></div>'+
      '<div class="stat"><b>~'+steps.toLocaleString("id-ID")+'</b><small>Perkiraan langkah</small></div>';
  }
  function renderList(){
    var q=$("q").value.toLowerCase(), s=$("sort").value;
    var arr=data.filter(function(d){return d.nama.toLowerCase().indexOf(q)>-1});
    arr.sort(function(a,b){
      if(s==="far")return b.jarak-a.jarak;
      if(s==="long")return b.durasi-a.durasi;
      return (b.tgl||"").localeCompare(a.tgl||"")||b.id-a.id;
    });
    if(!arr.length){$("list").innerHTML='<div class="empty">Belum ada catatan. Yuk mulai jalan! 👟</div>';return}
    $("list").innerHTML=arr.map(function(d){
      var pace=d.jarak>0?(d.durasi/d.jarak).toFixed(1)+' mnt/km':'-';
      var del=confirmId===d.id
        ?'<button class="sure" data-a="yes" data-id="'+d.id+'">Yakin hapus?</button><button class="edit" data-a="no" data-id="'+d.id+'">Batal</button>'
        :'<button class="edit" data-a="edit" data-id="'+d.id+'">Edit</button><button class="del" data-a="del" data-id="'+d.id+'">Hapus</button>';
      return '<article class="item"><div class="ico">'+(icons[d.kat]||"🚶")+'</div><div>'+
        '<h3>'+esc(d.nama)+'</h3><div class="meta">'+fmtDate(d.tgl)+' · '+d.jarak+' km · '+d.durasi+' mnt · '+pace+'</div>'+
        (d.cat?'<div class="meta">'+esc(d.cat)+'</div>':'')+'<span class="tag">'+esc(d.kat)+'</span></div>'+
        '<div class="acts">'+del+'</div></article>';
    }).join("");
  }
  function render(){renderStats();renderList()}

  function resetForm(){
    editId=null;["nama","jarak","durasi","cat"].forEach(function(i){$(i).value=""});
    $("tgl").value=new Date().toISOString().slice(0,10);$("kat").selectedIndex=0;
    $("formTitle").textContent="➕ Tambah jalan baru";$("save").textContent="Simpan";$("cancel").hidden=true;$("err").textContent="";
  }
  function save(){
    var nama=$("nama").value.trim(), jarak=parseFloat($("jarak").value), durasi=parseInt($("durasi").value,10);
    if(!nama){$("err").textContent="Nama rute wajib diisi.";return}
    if(!(jarak>=0)||!(durasi>=0)){$("err").textContent="Jarak dan durasi harus berupa angka.";return}
    var obj={nama:nama,tgl:$("tgl").value,kat:$("kat").value,jarak:jarak,durasi:durasi,cat:$("cat").value.trim()};
    if(editId!==null){data=data.map(function(d){return d.id===editId?Object.assign({id:d.id},obj):d})}   // UPDATE
    else{obj.id=Date.now();data.push(obj)}                                                                  // CREATE
    persist();resetForm();render();
  }
  $("save").onclick=save;$("cancel").onclick=resetForm;
  $("q").oninput=renderList;$("sort").onchange=renderList;
  $("list").onclick=function(e){
    var b=e.target.closest("button");if(!b)return;
    var id=Number(b.dataset.id),a=b.dataset.a;
    if(a==="edit"){
      var d=data.filter(function(x){return x.id===id})[0];if(!d)return;
      editId=id;$("nama").value=d.nama;$("tgl").value=d.tgl;$("kat").value=d.kat;$("jarak").value=d.jarak;$("durasi").value=d.durasi;$("cat").value=d.cat;
      $("formTitle").textContent="✏️ Edit catatan";$("save").textContent="Perbarui";$("cancel").hidden=false;
      window.scrollTo({top:0,behavior:"smooth"});
    }else if(a==="del"){confirmId=id;renderList()}
    else if(a==="no"){confirmId=null;renderList()}
    else if(a==="yes"){data=data.filter(function(x){return x.id!==id});confirmId=null;      // DELETE
      if(editId===id)resetForm();persist();render()}
  };
  load();resetForm();render();
})();