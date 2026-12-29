const foods = [
  {name:"Idli",kcal:58,p:2.0,c:12.0,f:.2,unit:"1 medium idli"},
  {name:"Plain dosa",kcal:168,p:4.0,c:27.0,f:4.5,unit:"1 medium dosa"},
  {name:"Puttu",kcal:180,p:3.5,c:38,f:1.2,unit:"1 serving"},
  {name:"Appam",kcal:120,p:2.0,c:25,f:1.0,unit:"1 medium appam"},
  {name:"Kerala porotta",kcal:260,p:5,c:36,f:10,unit:"1 porotta"},
  {name:"Cooked white rice",kcal:130,p:2.7,c:28.2,f:.3,unit:"100 g"},
  {name:"Sambar",kcal:75,p:3.5,c:11,f:2,unit:"1 cup"},
  {name:"Chicken curry",kcal:220,p:22,c:6,f:12,unit:"1 serving"},
  {name:"Boiled egg",kcal:78,p:6.3,c:.6,f:5.3,unit:"1 large egg"},
  {name:"Banana",kcal:105,p:1.3,c:27,f:.4,unit:"1 medium banana"},
  {name:"Apple",kcal:95,p:.5,c:25,f:.3,unit:"1 medium apple"},
  {name:"Oats, cooked",kcal:154,p:5.4,c:27,f:2.6,unit:"1 cup"},
  {name:"Plain yogurt",kcal:100,p:5.7,c:7.8,f:5.3,unit:"1 cup"},
  {name:"Grilled chicken breast",kcal:165,p:31,c:0,f:3.6,unit:"100 g"},
  {name:"Chapati",kcal:120,p:3.5,c:18,f:3.5,unit:"1 medium chapati"},
  {name:"Dal",kcal:180,p:10,c:27,f:4,unit:"1 cup"},
  {name:"Chicken biryani",kcal:450,p:24,c:55,f:15,unit:"1 plate"},
  {name:"Filter coffee with milk",kcal:75,p:3,c:9,f:3,unit:"1 cup"}
];
const $ = id => document.getElementById(id);
const storeKey = "mealwise-meals-v1";
let meals = JSON.parse(localStorage.getItem(storeKey) || "[]");
$("todayLabel").textContent = new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric"}).format(new Date());
function save(){localStorage.setItem(storeKey,JSON.stringify(meals));render();}
function render(){
  const totals=meals.reduce((a,m)=>({kcal:a.kcal+m.kcal,p:a.p+m.p,c:a.c+m.c,f:a.f+m.f}),{kcal:0,p:0,c:0,f:0});
  $("caloriesValue").textContent=Math.round(totals.kcal).toLocaleString("en-IN");
  $("proteinValue").textContent=Math.round(totals.p);$("carbsValue").textContent=Math.round(totals.c);$("fatValue").textContent=Math.round(totals.f);
  $("calorieRemaining").textContent=Math.max(0,2000-Math.round(totals.kcal)).toLocaleString("en-IN");
  $("calorieBar").style.width=Math.min(100,totals.kcal/2000*100)+"%";
  $("proteinBar").style.width=Math.min(100,totals.p/120*100)+"%";
  $("carbsBar").style.width=Math.min(100,totals.c/250*100)+"%";
  $("fatBar").style.width=Math.min(100,totals.f/65*100)+"%";
  $("mealCount").textContent=meals.length+" "+(meals.length===1?"meal":"meals");
  const list=$("mealList");
  if(!meals.length){list.innerHTML='<div class="empty-state"><div class="empty-icon">＋</div><h3>Your day starts here</h3><p>Add your first meal to see your nutrition summary.</p></div>';return;}
  list.innerHTML=meals.map((m,i)=>`<div class="meal-item"><div class="food-dot">✿</div><div class="meal-info"><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.type)} · ${m.servings} serving(s) · P ${Math.round(m.p)}g / C ${Math.round(m.c)}g / F ${Math.round(m.f)}g</small></div><span class="meal-kcal">${Math.round(m.kcal)} kcal</span><button class="delete-meal" data-delete="${i}" aria-label="Delete ${escapeHtml(m.name)}">×</button></div>`).join("");
  list.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{meals.splice(Number(b.dataset.delete),1);save();}));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function findFood(q){const term=q.toLowerCase().trim();return foods.find(f=>f.name.toLowerCase()===term)||foods.find(f=>f.name.toLowerCase().includes(term))||foods.find(f=>term.includes(f.name.toLowerCase()));}
function showSuggestions(){
 const q=$("foodSearch").value.trim().toLowerCase();const box=$("suggestions");
 const matches=(q?foods.filter(f=>f.name.toLowerCase().includes(q)):foods.slice(0,5)).slice(0,5);
 box.innerHTML=matches.map(f=>`<button class="suggestion" type="button" data-food="${escapeHtml(f.name)}">${escapeHtml(f.name)} · ${f.kcal} kcal</button>`).join("");
 box.querySelectorAll("[data-food]").forEach(b=>b.addEventListener("click",()=>{$("foodSearch").value=b.dataset.food;box.innerHTML="";}));
}
$("foodSearch").addEventListener("input",showSuggestions);
$("mealForm").addEventListener("submit",e=>{
 e.preventDefault();const name=$("foodSearch").value.trim();const servings=Number($("servings").value);const food=findFood(name);
 if(!food){alert("That food isn't in the starter list yet. For now, try a listed food or wait for our custom-food feature.");return;}
 if(!Number.isFinite(servings)||servings<=0){alert("Enter a valid serving amount.");return;}
 meals.push({name:food.name,type:$("mealType").value,servings,kcal:food.kcal*servings,p:food.p*servings,c:food.c*servings,f:food.f*servings});
 $("foodSearch").value="";$("servings").value="1";$("suggestions").innerHTML="";save();
});
render();showSuggestions();