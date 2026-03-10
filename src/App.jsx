import { useState, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────────────────────
// MOCK DATABASE
// ─────────────────────────────────────────────────────────────
const USERS = [
  { id: 1, name: "Nick Fury",       role: "Admin",   country: null,     avatar: "NF", color: "#e63946" },
  { id: 2, name: "Captain Marvel",  role: "Manager", country: "India",   avatar: "CM", color: "#5B4FE8" },
  { id: 3, name: "Captain America", role: "Manager", country: "America", avatar: "CA", color: "#1d3557" },
  { id: 4, name: "Thanos",          role: "Member",  country: "India",   avatar: "TH", color: "#6d3b8c" },
  { id: 5, name: "Thor",            role: "Member",  country: "India",   avatar: "TR", color: "#e9c46a" },
  { id: 6, name: "Travis",          role: "Member",  country: "America", avatar: "TV", color: "#2a9d8f" },
];

const RESTAURANTS = [
  {
    id: 1, name: "Spice Garden",         country: "India",   cuisine: "North Indian",
    emoji: "🍛", accent: "#e76f51", rating: 4.8, deliveryTime: "25-35 min",
    menu: [
      { id: 101, name: "Butter Chicken",  price: 280, cat: "Main",    emoji: "🍗" },
      { id: 102, name: "Dal Makhani",     price: 220, cat: "Main",    emoji: "🫘" },
      { id: 103, name: "Garlic Naan",     price: 60,  cat: "Bread",   emoji: "🫓" },
      { id: 104, name: "Chicken Biryani", price: 320, cat: "Main",    emoji: "🍚" },
      { id: 105, name: "Mango Lassi",     price: 90,  cat: "Drinks",  emoji: "🥭" },
      { id: 106, name: "Gulab Jamun",     price: 80,  cat: "Dessert", emoji: "🍮" },
    ],
  },
  {
    id: 2, name: "Mumbai Street Bites",  country: "India",   cuisine: "Street Food",
    emoji: "🥘", accent: "#f4a261", rating: 4.5, deliveryTime: "15-25 min",
    menu: [
      { id: 201, name: "Pav Bhaji",   price: 120, cat: "Main",    emoji: "🥘" },
      { id: 202, name: "Vada Pav",    price: 40,  cat: "Snack",   emoji: "🍔" },
      { id: 203, name: "Pani Puri",   price: 60,  cat: "Snack",   emoji: "🫙" },
      { id: 204, name: "Bhel Puri",   price: 80,  cat: "Snack",   emoji: "🥗" },
      { id: 205, name: "Cutting Chai",price: 15,  cat: "Drinks",  emoji: "☕" },
      { id: 206, name: "Kulfi",       price: 50,  cat: "Dessert", emoji: "🍦" },
    ],
  },
  {
    id: 3, name: "The Burger Joint",     country: "America", cuisine: "American",
    emoji: "🍔", accent: "#e63946", rating: 4.7, deliveryTime: "20-30 min",
    menu: [
      { id: 301, name: "Smash Burger",    price: 12.99, cat: "Main",   emoji: "🍔" },
      { id: 302, name: "BBQ Bacon Burger",price: 15.99, cat: "Main",   emoji: "🥓" },
      { id: 303, name: "Loaded Fries",    price: 7.99,  cat: "Sides",  emoji: "🍟" },
      { id: 304, name: "Onion Rings",     price: 5.99,  cat: "Sides",  emoji: "🧅" },
      { id: 305, name: "Vanilla Shake",   price: 6.99,  cat: "Drinks", emoji: "🥤" },
      { id: 306, name: "Apple Pie Slice", price: 4.99,  cat: "Dessert",emoji: "🥧" },
    ],
  },
  {
    id: 4, name: "Tex-Mex Kitchen",      country: "America", cuisine: "Mexican",
    emoji: "🌮", accent: "#2dc653", rating: 4.6, deliveryTime: "30-40 min",
    menu: [
      { id: 401, name: "Carne Asada Tacos",price: 13.99, cat: "Main",   emoji: "🌮" },
      { id: 402, name: "Loaded Burrito",   price: 11.99, cat: "Main",   emoji: "🌯" },
      { id: 403, name: "Guacamole & Chips",price: 8.99,  cat: "Sides",  emoji: "🥑" },
      { id: 404, name: "Queso Dip",        price: 6.99,  cat: "Sides",  emoji: "🧀" },
      { id: 405, name: "Horchata",         price: 4.99,  cat: "Drinks", emoji: "🍶" },
      { id: 406, name: "Churros",          price: 5.99,  cat: "Dessert",emoji: "🍩" },
    ],
  },
];

const INIT_PAYMENTS = [
  { id: 1, type: "Credit Card", brand: "Visa",       last4: "4242", expiry: "12/26", country: "India"   },
  { id: 2, type: "UPI",         brand: "GPay",       last4: "pay@sbi", expiry: "—",  country: "India"   },
  { id: 3, type: "Credit Card", brand: "Mastercard", last4: "1111", expiry: "08/27", country: "America" },
  { id: 4, type: "Debit Card",  brand: "Visa",       last4: "5678", expiry: "03/25", country: "America" },
];

// ─────────────────────────────────────────────────────────────
// RBAC + Re-BAC
// ─────────────────────────────────────────────────────────────
const PERMS = {
  Admin:   ["view","create_order","checkout","cancel_order","manage_payments"],
  Manager: ["view","create_order","checkout","cancel_order"],
  Member:  ["view","create_order"],
};

function can(user, action) {
  return !!user && (PERMS[user.role]?.includes(action) ?? false);
}

// Re-BAC: Admin sees all; others see only their country
function inScope(user, entity) {
  if (!user) return false;
  if (user.role === "Admin") return true;
  return entity.country === user.country;
}

// ─────────────────────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────────────────────
const fmt = (country, n) =>
  country === "India" ? `₹${n}` : `$${parseFloat(n).toFixed(2)}`;

let _oid = 5000;
const newOid = () => ++_oid;

const STATUS_STYLE = {
  Pending:   { bg: "#fff8e1", fg: "#b45309", dot: "#f59e0b" },
  Confirmed: { bg: "#e0f2fe", fg: "#075985", dot: "#0ea5e9" },
  Delivered: { bg: "#dcfce7", fg: "#15803d", dot: "#22c55e" },
  Cancelled: { bg: "#fee2e2", fg: "#991b1b", dot: "#ef4444" },
};

// ─────────────────────────────────────────────────────────────
// SMALL SHARED COMPONENTS
// ─────────────────────────────────────────────────────────────

const RolePill = ({ role }) => {
  const c = { Admin:"#e63946", Manager:"#5B4FE8", Member:"#2a9d8f" }[role];
  return (
    <span style={{
      background: c, color:"#fff", fontSize:10, fontWeight:800,
      padding:"2px 9px", borderRadius:20, letterSpacing:1, textTransform:"uppercase"
    }}>{role}</span>
  );
};

const Flag = ({ country }) =>
  <span title={country}>{country === "India" ? "🇮🇳" : country === "America" ? "🇺🇸" : "🌍"}</span>;

function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, []);
  const isErr = msg.startsWith("❌") || msg.startsWith("⚠️");
  return (
    <div style={{
      position:"fixed", bottom:32, right:32, zIndex:9999,
      background: isErr ? "#1a1a2e" : "#1a1a2e",
      color:"#fff", padding:"13px 22px", borderRadius:12, fontWeight:600, fontSize:14,
      boxShadow:"0 8px 32px rgba(0,0,0,.35)",
      borderLeft: `4px solid ${isErr ? "#ef4444" : "#22c55e"}`,
      animation:"toastIn .3s cubic-bezier(.34,1.56,.64,1)"
    }}>{msg}</div>
  );
}

function Modal({ open, onClose, title, width=460, children }) {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position:"fixed", inset:0, background:"rgba(0,0,0,.55)",
      zIndex:2000, display:"flex", alignItems:"center", justifyContent:"center", padding:20
    }}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:"#fff", borderRadius:20, padding:32,
        width:"100%", maxWidth:width, maxHeight:"85vh", overflowY:"auto",
        boxShadow:"0 32px 80px rgba(0,0,0,.25)"
      }}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
          <h3 style={{margin:0,fontFamily:"'Playfair Display',Georgia,serif",fontSize:20}}>{title}</h3>
          <button onClick={onClose} style={{
            background:"#f1f1f1",border:"none",borderRadius:"50%",
            width:32,height:32,cursor:"pointer",fontSize:16,lineHeight:1
          }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

const Btn = ({ children, onClick, variant="primary", disabled, small, style:sx }) => {
  const base = {
    border:"none", borderRadius:10, cursor: disabled ? "not-allowed" : "pointer",
    fontWeight:700, fontFamily:"inherit", transition:"all .15s",
    opacity: disabled ? .5 : 1,
    padding: small ? "6px 14px" : "10px 22px",
    fontSize: small ? 12 : 14,
    ...sx,
  };
  const variants = {
    primary:  { background:"#e63946", color:"#fff" },
    secondary:{ background:"#f1f1f1", color:"#333" },
    outline:  { background:"transparent", border:"1.5px solid #ddd", color:"#333" },
    danger:   { background:"#fee2e2", color:"#991b1b" },
    success:  { background:"#dcfce7", color:"#15803d" },
  };
  return <button onClick={disabled ? undefined : onClick} style={{...base,...variants[variant]}}>{children}</button>;
};

// ─────────────────────────────────────────────────────────────
// LOGIN SCREEN
// ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  return (
    <div style={{
      minHeight:"100vh", background:"#0f0f1a",
      display:"flex", alignItems:"center", justifyContent:"center",
      width:"100%",
      fontFamily:"'Playfair Display',Georgia,serif",
      backgroundImage:"radial-gradient(ellipse at 20% 50%, #1a1a3e 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, #2d1b3e 0%, transparent 50%)"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes toastIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:none} }
        @keyframes pulse   { 0%,100%{opacity:.6} 50%{opacity:1} }
        * { box-sizing:border-box; }
        ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-thumb{background:#ddd;border-radius:3px}
      `}</style>

      <div style={{animation:"fadeUp .5s ease",width:"100%",padding:24}}>
        <div style={{textAlign:"center",marginBottom:48}}>
          <div style={{fontSize:48,marginBottom:12}}>🍽️</div>
          <h1 style={{color:"#fff",fontSize:48,margin:0,letterSpacing:-1}}>
            Slooze<span style={{color:"#e63946"}}>Eats</span>
          </h1>
          <p style={{color:"#888",marginTop:10,fontFamily:"'DM Sans',sans-serif",fontSize:16}}>
            Select a user to enter the app
          </p>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:16}}>
          {USERS.map(u => (
            <button key={u.id} onClick={() => onLogin(u)} style={{
              background:"rgba(255,255,255,.05)", border:"1.5px solid rgba(255,255,255,.1)",
              borderRadius:16, padding:24, cursor:"pointer", textAlign:"left",
              transition:"all .2s", color:"#fff", fontFamily:"'DM Sans',sans-serif"
            }}
            onMouseEnter={e=>{ e.currentTarget.style.background="rgba(255,255,255,.1)"; e.currentTarget.style.borderColor=u.color; }}
            onMouseLeave={e=>{ e.currentTarget.style.background="rgba(255,255,255,.05)"; e.currentTarget.style.borderColor="rgba(255,255,255,.1)"; }}>
              <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
                <div style={{
                  width:48,height:48,borderRadius:"50%",background:u.color,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:15,fontWeight:800,flexShrink:0
                }}>{u.avatar}</div>
                <div>
                  <div style={{fontWeight:700,fontSize:16}}>{u.name}</div>
                  <div style={{color:"#888",fontSize:12,marginTop:2}}>
                    {u.country ? <Flag country={u.country}/> : "🌍"} {u.country || "Global"}
                  </div>
                </div>
              </div>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <RolePill role={u.role}/>
                {!can(u,"checkout") && (
                  <span style={{fontSize:11,color:"#666"}}>Browse only</span>
                )}
              </div>
            </button>
          ))}
        </div>

        <p style={{textAlign:"center",color:"#555",marginTop:32,fontSize:13,fontFamily:"'DM Sans',sans-serif"}}>
          Re-BAC enforced · India users see 🇮🇳 data only · America users see 🇺🇸 data only · Admin sees all
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CART SIDEBAR
// ─────────────────────────────────────────────────────────────
function CartSidebar({ cart, user, payments, allItems, onClose, onCheckout, onRemove, onAdd }) {
  const [selPay, setSelPay] = useState(null);
  const myPayments = payments.filter(p => user.role === "Admin" ? true : p.country === user.country);
  const items = Object.entries(cart).map(([id,qty]) => ({
    ...allItems.find(i=>i.id===parseInt(id)), qty, id:parseInt(id)
  }));
  const total = items.reduce((s,i)=>s+i.price*i.qty,0);

  return (
    <div style={{
      position:"fixed",inset:0,zIndex:1500,display:"flex",justifyContent:"flex-end"
    }}>
      <div onClick={onClose} style={{flex:1,background:"rgba(0,0,0,.4)"}}/>
      <div style={{
        width:380,background:"#fff",display:"flex",flexDirection:"column",
        boxShadow:"-16px 0 60px rgba(0,0,0,.15)", animation:"slideRight .25s ease"
      }}>
        <style>{`@keyframes slideRight{from{transform:translateX(100%)}to{transform:none}}`}</style>
        <div style={{padding:"24px 24px 16px",borderBottom:"1px solid #f0f0f0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h3 style={{margin:0,fontFamily:"'Playfair Display',Georgia,serif",fontSize:20}}>🛒 Your Cart</h3>
          <button onClick={onClose} style={{background:"#f1f1f1",border:"none",borderRadius:"50%",width:32,height:32,cursor:"pointer"}}>✕</button>
        </div>

        <div style={{flex:1,overflowY:"auto",padding:"16px 24px"}}>
          {items.length === 0 ? (
            <div style={{textAlign:"center",padding:"40px 0",color:"#aaa"}}>
              <div style={{fontSize:48}}>🛒</div>
              <p>Cart is empty</p>
            </div>
          ) : items.map(item=>(
            <div key={item.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 0",borderBottom:"1px solid #f9f9f9"}}>
              <span style={{fontSize:28}}>{item.emoji}</span>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{item.name}</div>
                <div style={{color:"#e63946",fontWeight:700,fontSize:13}}>{fmt(user.country||"India",item.price)}</div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <button onClick={()=>onRemove(item.id)} style={{background:"#f1f1f1",border:"none",borderRadius:"50%",width:28,height:28,cursor:"pointer",fontWeight:700}}>−</button>
                <span style={{fontWeight:700,minWidth:16,textAlign:"center"}}>{item.qty}</span>
                <button onClick={()=>onAdd(item)} style={{background:"#e63946",color:"#fff",border:"none",borderRadius:"50%",width:28,height:28,cursor:"pointer",fontWeight:700}}>+</button>
              </div>
            </div>
          ))}
        </div>

        <div style={{padding:"16px 24px",borderTop:"1px solid #f0f0f0"}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:16,fontSize:18,fontWeight:700}}>
            <span>Total</span>
            <span style={{color:"#e63946"}}>{fmt(user.country||"India",total)}</span>
          </div>

          {can(user,"checkout") ? (
            <>
              <p style={{margin:"0 0 10px",fontWeight:600,fontSize:13,color:"#555"}}>Select Payment Method</p>
              {myPayments.map(p=>(
                <div key={p.id} onClick={()=>setSelPay(p.id)} style={{
                  border:`2px solid ${selPay===p.id?"#e63946":"#eee"}`,
                  borderRadius:10,padding:"10px 14px",marginBottom:8,cursor:"pointer",
                  background:selPay===p.id?"#fff5f5":"#fafafa",
                  display:"flex",alignItems:"center",gap:10,transition:"all .15s"
                }}>
                  <span style={{fontSize:20}}>{p.type==="UPI"?"📱":"💳"}</span>
                  <div>
                    <div style={{fontWeight:600,fontSize:13}}>{p.brand} ···{p.last4}</div>
                    <div style={{fontSize:11,color:"#888"}}>{p.type} · {p.expiry}</div>
                  </div>
                  {selPay===p.id && <span style={{marginLeft:"auto",color:"#e63946",fontWeight:700}}>✓</span>}
                </div>
              ))}
              {myPayments.length===0 && (
                <p style={{color:"#aaa",fontSize:13,textAlign:"center"}}>No payment methods available</p>
              )}
              <Btn
                onClick={()=>selPay && onCheckout(selPay)}
                disabled={!selPay || items.length===0}
                style={{width:"100%",marginTop:12,padding:"13px",fontSize:15,borderRadius:12}}
              >Place Order →</Btn>
            </>
          ) : (
            <div style={{background:"#fff8e1",borderRadius:12,padding:"14px 16px",textAlign:"center",border:"1px solid #fde68a"}}>
              <div style={{fontSize:24,marginBottom:6}}>🔒</div>
              <p style={{margin:0,fontSize:13,color:"#92400e",fontWeight:600}}>Members cannot checkout</p>
              <p style={{margin:"4px 0 0",fontSize:12,color:"#b45309"}}>Ask a Manager or Admin to place the order</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PAGE: RESTAURANTS
// ─────────────────────────────────────────────────────────────
function RestaurantsPage({ user, cart, onAdd, onRemove, toast }) {
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState("All");
  const visible = RESTAURANTS.filter(r => inScope(user, r));
  const cats = ["All", ...new Set(visible.map(r=>r.cuisine))];

  return (
    <div>
      <div style={{marginBottom:28}}>
        <h1 style={{margin:"0 0 6px",fontFamily:"'Playfair Display',Georgia,serif",fontSize:32}}>
          {user.role==="Admin" ? "🌍 All Restaurants" : `${user.country==="India"?"🇮🇳":"🇺🇸"} Restaurants · ${user.country}`}
        </h1>
        <p style={{color:"#777",margin:0,fontSize:15}}>
          {visible.length} location{visible.length!==1?"s":""} available
          {user.role!=="Admin" && <span style={{marginLeft:8,background:"#e8f5e9",color:"#2e7d32",padding:"2px 10px",borderRadius:10,fontSize:12,fontWeight:600}}>Re-BAC: {user.country} only</span>}
        </p>
      </div>

      {/* Filter tabs */}
      <div style={{display:"flex",gap:8,marginBottom:24,flexWrap:"wrap"}}>
        {cats.map(c=>(
          <button key={c} onClick={()=>setFilter(c)} style={{
            background:filter===c?"#e63946":"#fff", color:filter===c?"#fff":"#555",
            border:"1.5px solid",borderColor:filter===c?"#e63946":"#e0e0e0",
            borderRadius:20,padding:"6px 16px",cursor:"pointer",fontSize:13,fontWeight:600,
            fontFamily:"inherit",transition:"all .15s"
          }}>{c}</button>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:20}}>
        {visible.filter(r=>filter==="All"||r.cuisine===filter).map(r=>(
          <div key={r.id} style={{
            background:"#fff",borderRadius:20,overflow:"hidden",
            boxShadow: expanded===r.id
              ? `0 0 0 2.5px ${r.accent},0 16px 48px rgba(0,0,0,.12)`
              : "0 2px 20px rgba(0,0,0,.07)",
            transition:"all .25s"
          }}>
            <div
              onClick={()=>setExpanded(expanded===r.id?null:r.id)}
              style={{
                height:130, cursor:"pointer",
                background:`linear-gradient(135deg,${r.accent}18,${r.accent}35)`,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:72,userSelect:"none"
              }}
            >{r.emoji}</div>

            <div style={{padding:"18px 20px 16px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div>
                  <h3 style={{margin:0,fontFamily:"'Playfair Display',Georgia,serif",fontSize:18}}>{r.name}</h3>
                  <p style={{color:"#888",fontSize:13,margin:"4px 0 0"}}>{r.cuisine} · <Flag country={r.country}/> {r.country}</p>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{background:"#fff8e1",color:"#b45309",padding:"3px 9px",borderRadius:10,fontSize:12,fontWeight:700}}>⭐ {r.rating}</div>
                  <div style={{color:"#aaa",fontSize:11,marginTop:4}}>⏱ {r.deliveryTime}</div>
                </div>
              </div>

              <button onClick={()=>setExpanded(expanded===r.id?null:r.id)} style={{
                marginTop:12,width:"100%",background:"transparent",border:`1.5px solid ${r.accent}`,
                color:r.accent,borderRadius:10,padding:"7px",cursor:"pointer",fontWeight:700,
                fontSize:13,fontFamily:"inherit",transition:"all .15s"
              }}>
                {expanded===r.id ? "▲ Hide Menu" : "▼ View Menu"}
              </button>
            </div>

            {expanded===r.id && (
              <div style={{borderTop:"1px solid #f5f5f5",padding:"12px 20px 16px",animation:"fadeUp .2s ease"}}>
                <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
                {["Main","Bread","Sides","Snack","Drinks","Dessert"].map(cat=>{
                  const its = r.menu.filter(i=>i.cat===cat);
                  if(!its.length) return null;
                  return (
                    <div key={cat} style={{marginBottom:8}}>
                      <p style={{margin:"10px 0 6px",fontSize:11,fontWeight:800,color:"#bbb",textTransform:"uppercase",letterSpacing:1}}>{cat}</p>
                      {its.map(item=>{
                        const qty = cart[item.id]||0;
                        return (
                          <div key={item.id} style={{
                            display:"flex",alignItems:"center",justifyContent:"space-between",
                            padding:"8px 0",borderBottom:"1px solid #f9f9f9"
                          }}>
                            <div style={{display:"flex",alignItems:"center",gap:10}}>
                              <span style={{fontSize:22}}>{item.emoji}</span>
                              <div>
                                <div style={{fontSize:14,fontWeight:600}}>{item.name}</div>
                                <div style={{fontSize:13,color:r.accent,fontWeight:700}}>{fmt(r.country,item.price)}</div>
                              </div>
                            </div>
                            {qty>0 ? (
                              <div style={{display:"flex",alignItems:"center",gap:8}}>
                                <button onClick={()=>onRemove(item.id)} style={{background:"#f1f1f1",border:"none",borderRadius:"50%",width:28,height:28,cursor:"pointer",fontWeight:800,fontSize:14}}>−</button>
                                <span style={{fontWeight:800,fontSize:15,minWidth:18,textAlign:"center"}}>{qty}</span>
                                <button onClick={()=>onAdd(item)} style={{background:r.accent,color:"#fff",border:"none",borderRadius:"50%",width:28,height:28,cursor:"pointer",fontWeight:800,fontSize:14}}>+</button>
                              </div>
                            ) : (
                              <button
                                onClick={()=>can(user,"create_order")?onAdd(item):toast("❌ No permission to add items")}
                                style={{
                                  background:can(user,"create_order")?r.accent:"#f1f1f1",
                                  color:can(user,"create_order")?"#fff":"#bbb",
                                  border:"none",borderRadius:8,padding:"5px 14px",
                                  cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"inherit"
                                }}
                              >{can(user,"create_order")?"Add":"🔒"}</button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PAGE: ORDERS
// ─────────────────────────────────────────────────────────────
function OrdersPage({ user, orders, onCancel }) {
  const visible = orders.filter(o => inScope(user, o));

  return (
    <div>
      <div style={{marginBottom:28}}>
        <h1 style={{margin:"0 0 6px",fontFamily:"'Playfair Display',Georgia,serif",fontSize:32}}>📦 Orders</h1>
        <p style={{color:"#777",margin:0,fontSize:15}}>{visible.length} order{visible.length!==1?"s":""}</p>
      </div>

      {visible.length===0 ? (
        <div style={{background:"#fff",borderRadius:20,padding:"60px 40px",textAlign:"center",boxShadow:"0 2px 20px rgba(0,0,0,.06)"}}>
          <div style={{fontSize:60,marginBottom:16}}>📭</div>
          <h3 style={{fontFamily:"'Playfair Display',Georgia,serif",color:"#aaa"}}>No orders yet</h3>
          <p style={{color:"#ccc",fontSize:14}}>Browse restaurants to place your first order</p>
        </div>
      ) : (
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {visible.map(o=>{
            const s=STATUS_STYLE[o.status];
            return (
              <div key={o.id} style={{
                background:"#fff",borderRadius:20,padding:"24px 28px",
                boxShadow:"0 2px 20px rgba(0,0,0,.07)",
                borderLeft:`4px solid ${s.dot}`
              }}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
                      <span style={{fontFamily:"'Playfair Display',Georgia,serif",fontWeight:700,fontSize:17}}>Order #{o.id}</span>
                      <span style={{
                        background:s.bg,color:s.fg,padding:"3px 11px",borderRadius:20,
                        fontSize:12,fontWeight:700,display:"inline-flex",alignItems:"center",gap:5
                      }}>
                        <span style={{width:6,height:6,borderRadius:"50%",background:s.dot,display:"inline-block"}}/>
                        {o.status}
                      </span>
                      <span style={{color:"#bbb",fontSize:12}}>{o.createdAt}</span>
                      <Flag country={o.country}/>
                    </div>
                    <p style={{margin:"0 0 10px",color:"#555",fontSize:14,fontWeight:600}}>{o.restaurantName}</p>
                    <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                      {o.items.map(i=>(
                        <span key={i.id} style={{
                          background:"#f8f8f8",border:"1px solid #eee",
                          borderRadius:8,padding:"4px 10px",fontSize:13
                        }}>{i.emoji} {i.name} ×{i.qty}</span>
                      ))}
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:24,fontWeight:800,color:"#e63946",fontFamily:"'Playfair Display',Georgia,serif"}}>
                      {fmt(o.country,o.total)}
                    </div>
                    {can(user,"cancel_order") && o.status!=="Cancelled" && o.status!=="Delivered" && (
                      <Btn variant="danger" small onClick={()=>onCancel(o.id)} style={{marginTop:8}}>
                        Cancel Order
                      </Btn>
                    )}
                    {!can(user,"cancel_order") && (
                      <div style={{marginTop:8,fontSize:11,color:"#ccc"}}>🔒 Can't cancel</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PAGE: PAYMENTS
// ─────────────────────────────────────────────────────────────
function PaymentsPage({ user, payments, setPayments, toast }) {
  const [addModal, setAddModal]   = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [form, setForm]           = useState({ type:"Credit Card", brand:"Visa", last4:"", expiry:"" });

  const canManage = can(user,"manage_payments");
  const visible   = payments.filter(p => inScope(user, p));

  const handleAdd = () => {
    if(!form.last4.trim()) return toast("⚠️ Enter card/UPI details");
    setPayments(prev=>[...prev,{ ...form, id:Date.now(), country: user.role==="Admin" ? form.country||"India" : user.country }]);
    setAddModal(false);
    setForm({type:"Credit Card",brand:"Visa",last4:"",expiry:""});
    toast("✅ Payment method added");
  };

  const handleEdit = () => {
    setPayments(prev=>prev.map(p=>p.id===editItem.id?editItem:p));
    setEditItem(null);
    toast("✅ Payment method updated");
  };

  const handleDelete = (id) => {
    setPayments(prev=>prev.filter(p=>p.id!==id));
    toast("🗑️ Payment method removed");
  };

  const CARD_ICONS = { Visa:"💳", Mastercard:"💳", GPay:"📱", Paytm:"📱", AmEx:"💳", Discover:"💳", UPI:"📱" };

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:28,flexWrap:"wrap",gap:12}}>
        <div>
          <h1 style={{margin:"0 0 6px",fontFamily:"'Playfair Display',Georgia,serif",fontSize:32}}>💳 Payment Methods</h1>
          <p style={{color:"#777",margin:0,fontSize:15}}>
            {visible.length} method{visible.length!==1?"s":""}
            {!canManage && <span style={{marginLeft:10,background:"#fee2e2",color:"#991b1b",padding:"2px 10px",borderRadius:10,fontSize:12,fontWeight:600}}>🔒 View only</span>}
          </p>
        </div>
        {canManage && <Btn onClick={()=>setAddModal(true)}>+ Add Method</Btn>}
      </div>

      {!canManage && (
        <div style={{background:"#fff8e1",border:"1px solid #fde68a",borderRadius:14,padding:"16px 20px",marginBottom:24,display:"flex",gap:12,alignItems:"center"}}>
          <span style={{fontSize:24}}>⚠️</span>
          <div>
            <p style={{margin:0,fontWeight:700,color:"#92400e"}}>Read-only Access</p>
            <p style={{margin:"2px 0 0",fontSize:13,color:"#b45309"}}>Only Admins can add or modify payment methods.</p>
          </div>
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {visible.map(p=>(
          <div key={p.id} style={{
            background:"linear-gradient(135deg,#1a1a2e,#2d2d4e)",
            borderRadius:20,padding:"28px 24px",color:"#fff",
            boxShadow:"0 8px 32px rgba(0,0,0,.2)",position:"relative",overflow:"hidden"
          }}>
            <div style={{
              position:"absolute",right:-30,top:-30,width:120,height:120,
              borderRadius:"50%",background:"rgba(255,255,255,.05)"
            }}/>
            <div style={{fontSize:32,marginBottom:12}}>{CARD_ICONS[p.brand]||"💳"}</div>
            <div style={{fontSize:20,fontWeight:700,letterSpacing:3,marginBottom:4}}>
              ···· ···· ···· {p.last4}
            </div>
            <div style={{fontSize:13,color:"#aaa",marginBottom:16}}>{p.type} · {p.brand}</div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:10,color:"#888",textTransform:"uppercase",letterSpacing:1}}>Expires</div>
                <div style={{fontWeight:600}}>{p.expiry}</div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <Flag country={p.country}/>
                <span style={{fontSize:12,color:"#aaa"}}>{p.country}</span>
              </div>
            </div>
            {canManage && (
              <div style={{display:"flex",gap:8,marginTop:20}}>
                <Btn small variant="outline" onClick={()=>setEditItem({...p})}
                  style={{color:"#fff",borderColor:"rgba(255,255,255,.3)"}}>Edit</Btn>
                <Btn small variant="danger" onClick={()=>handleDelete(p.id)}
                  style={{background:"rgba(239,68,68,.2)",color:"#fca5a5",border:"none"}}>Delete</Btn>
              </div>
            )}
          </div>
        ))}

        {visible.length===0 && (
          <div style={{gridColumn:"1/-1",background:"#fff",borderRadius:20,padding:"50px",textAlign:"center",boxShadow:"0 2px 20px rgba(0,0,0,.06)"}}>
            <div style={{fontSize:48,marginBottom:12}}>💳</div>
            <p style={{color:"#bbb",fontFamily:"'Playfair Display',Georgia,serif",fontSize:18}}>No payment methods</p>
          </div>
        )}
      </div>

      {/* ADD MODAL */}
      <Modal open={addModal} onClose={()=>setAddModal(false)} title="Add Payment Method">
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {[
            { label:"Type", key:"type", options:["Credit Card","Debit Card","UPI","Net Banking"] },
            { label:"Brand", key:"brand", options:["Visa","Mastercard","AmEx","GPay","Paytm","Discover"] },
          ].map(f=>(
            <div key={f.key}>
              <label style={{fontSize:12,fontWeight:700,color:"#888",display:"block",marginBottom:4}}>{f.label}</label>
              <select value={form[f.key]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))}
                style={{width:"100%",padding:"10px 12px",borderRadius:10,border:"1.5px solid #e0e0e0",fontSize:14,fontFamily:"inherit",outline:"none"}}>
                {f.options.map(o=><option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
          {[
            {label:"Card Number / UPI ID",key:"last4",placeholder:"Last 4 digits or UPI ID"},
            {label:"Expiry",key:"expiry",placeholder:"MM/YY or —"},
          ].map(f=>(
            <div key={f.key}>
              <label style={{fontSize:12,fontWeight:700,color:"#888",display:"block",marginBottom:4}}>{f.label}</label>
              <input value={form[f.key]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))}
                placeholder={f.placeholder}
                style={{width:"100%",padding:"10px 12px",borderRadius:10,border:"1.5px solid #e0e0e0",fontSize:14,fontFamily:"inherit",outline:"none"}}/>
            </div>
          ))}
          {user.role==="Admin" && (
            <div>
              <label style={{fontSize:12,fontWeight:700,color:"#888",display:"block",marginBottom:4}}>Country</label>
              <select value={form.country||"India"} onChange={e=>setForm(p=>({...p,country:e.target.value}))}
                style={{width:"100%",padding:"10px 12px",borderRadius:10,border:"1.5px solid #e0e0e0",fontSize:14,fontFamily:"inherit",outline:"none"}}>
                <option>India</option><option>America</option>
              </select>
            </div>
          )}
          <Btn onClick={handleAdd} style={{marginTop:8,padding:"12px"}}>Add Payment Method</Btn>
        </div>
      </Modal>

      {/* EDIT MODAL */}
      <Modal open={!!editItem} onClose={()=>setEditItem(null)} title="Edit Payment Method">
        {editItem && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            {[
              {label:"Brand",key:"brand"},
              {label:"Last 4 / UPI ID",key:"last4"},
              {label:"Expiry",key:"expiry"},
            ].map(f=>(
              <div key={f.key}>
                <label style={{fontSize:12,fontWeight:700,color:"#888",display:"block",marginBottom:4}}>{f.label}</label>
                <input value={editItem[f.key]} onChange={e=>setEditItem(p=>({...p,[f.key]:e.target.value}))}
                  style={{width:"100%",padding:"10px 12px",borderRadius:10,border:"1.5px solid #e0e0e0",fontSize:14,fontFamily:"inherit",outline:"none"}}/>
              </div>
            ))}
            <Btn onClick={handleEdit} style={{marginTop:8,padding:"12px"}}>Save Changes</Btn>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// RBAC REFERENCE TABLE
// ─────────────────────────────────────────────────────────────
function RBACTable() {
  const rows = [
    { fn:"View restaurants & menu items", admin:true, manager:true, member:true },
    { fn:"Create order (add food items)",  admin:true, manager:true, member:true },
    { fn:"Place order (checkout & pay)",   admin:true, manager:true, member:false },
    { fn:"Cancel order",                   admin:true, manager:true, member:false },
    { fn:"Update payment method",          admin:true, manager:false,member:false },
  ];
  const Y = <span style={{color:"#22c55e",fontWeight:700}}>✓ Yes</span>;
  const N = <span style={{color:"#ef4444",fontWeight:700}}>✗ No</span>;
  return (
    <div style={{background:"#fff",borderRadius:20,padding:28,boxShadow:"0 2px 20px rgba(0,0,0,.07)"}}>
      <h2 style={{fontFamily:"'Playfair Display',Georgia,serif",margin:"0 0 20px",fontSize:22}}>🔐 RBAC + Re-BAC Reference</h2>
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:14}}>
          <thead>
            <tr style={{background:"#f8f8f8"}}>
              {["Function","Admin","Manager","Member"].map(h=>(
                <th key={h} style={{padding:"12px 16px",textAlign:"left",fontWeight:700,borderBottom:"2px solid #eee"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r,i)=>(
              <tr key={i} style={{borderBottom:"1px solid #f5f5f5"}}>
                <td style={{padding:"12px 16px",fontWeight:500}}>{r.fn}</td>
                <td style={{padding:"12px 16px"}}>{r.admin?Y:N}</td>
                <td style={{padding:"12px 16px"}}>{r.manager?Y:N}</td>
                <td style={{padding:"12px 16px"}}>{r.member?Y:N}</td>
              </tr>
            ))}
            <tr style={{background:"#f0f9ff",borderTop:"2px solid #bae6fd"}}>
              <td style={{padding:"12px 16px",fontWeight:600,color:"#0369a1"}} colSpan={4}>
                🌐 Re-BAC: Managers & Members can only view/act on data within their assigned country. Admin has global access.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser]           = useState(null);
  const [page, setPage]           = useState("restaurants");
  const [orders, setOrders]       = useState([]);
  const [payments, setPayments]   = useState(INIT_PAYMENTS);
  const [cart, setCart]           = useState({});
  const [cartOpen, setCartOpen]   = useState(false);
  const [toastMsg, setToastMsg]   = useState(null);

  const allItems = RESTAURANTS.flatMap(r=>r.menu);
  const toast    = useCallback(msg => setToastMsg(msg), []);

  const cartCount = Object.values(cart).reduce((a,b)=>a+b,0);
  const cartTotal = Object.entries(cart).reduce((s,[id,q])=>{
    const i=allItems.find(x=>x.id===parseInt(id)); return s+(i?i.price*q:0);
  },0);

  const addToCart = (item) => {
    if(!can(user,"create_order")) return toast("❌ No permission to add items");
    setCart(p=>({...p,[item.id]:(p[item.id]||0)+1}));
    toast(`✅ Added ${item.name}`);
  };

  const removeFromCart = (id) => {
    setCart(p=>{
      const n={...p};
      if(n[id]>1) n[id]--; else delete n[id];
      return n;
    });
  };

  const handleCheckout = (payId) => {
    const items = Object.entries(cart).map(([id,qty])=>({
      ...allItems.find(i=>i.id===parseInt(id)), qty
    }));
    const rest = RESTAURANTS.find(r=>r.menu.some(m=>m.id===parseInt(Object.keys(cart)[0])));
    const country = rest?.country || user.country || "India";
    setOrders(prev=>[{
      id: newOid(),
      userId: user.id,
      restaurantName: rest?.name || "Mixed",
      items, total: cartTotal,
      status: "Confirmed",
      paymentId: payId,
      country,
      createdAt: new Date().toLocaleTimeString(),
    }, ...prev]);
    setCart({});
    setCartOpen(false);
    setPage("orders");
    toast("🎉 Order placed successfully!");
  };

  const handleCancel = (id) => {
    setOrders(prev=>prev.map(o=>o.id===id?{...o,status:"Cancelled"}:o));
    toast("🚫 Order cancelled");
  };

  if(!user) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes toastIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#ddd;border-radius:3px}
      `}</style>
      <LoginScreen onLogin={u=>{setUser(u);setCart({});setPage("restaurants");}}/>
    </>
  );

  const navItems = [
    { id:"restaurants", label:"🏪 Restaurants" },
    { id:"orders",      label:"📦 Orders" },
    ...(can(user,"manage_payments") ? [{ id:"payments", label:"💳 Payments" }] : []),
    { id:"rbac",        label:"🔐 RBAC" },
  ];

  return (
    <div style={{fontFamily:"'DM Sans',sans-serif",background:"#F6F4F0",minHeight:"100vh",width:"100vw",overflowX:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes toastIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#ddd;border-radius:3px}
      `}</style>

      <nav style={{
        background:"#0f0f1a",color:"#fff",
        display:"flex",alignItems:"center",justifyContent:"space-between",
        padding:"0 28px",height:64,position:"sticky",top:0,zIndex:500,
        width:"100%", boxSizing:"border-box",
        boxShadow:"0 2px 30px rgba(0,0,0,.4)"
      }}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:26}}>🍽️</span>
          <span style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,fontWeight:900,letterSpacing:-0.5}}>
            Slooze<span style={{color:"#e63946"}}>Eats</span>
          </span>
        </div>

        <div style={{display:"flex",gap:4}}>
          {navItems.map(n=>(
            <button key={n.id} onClick={()=>setPage(n.id)} style={{
              background: page===n.id?"#e63946":"transparent",
              color:"#fff",border:"none",padding:"7px 16px",borderRadius:8,
              cursor:"pointer",fontSize:13,fontWeight:600,fontFamily:"inherit",transition:"all .15s"
            }}>{n.label}</button>
          ))}
        </div>

        <div style={{display:"flex",alignItems:"center",gap:12}}>
          {cartCount>0 && (
            <button onClick={()=>setCartOpen(true)} style={{
              background:"#e63946",color:"#fff",border:"none",borderRadius:20,
              padding:"7px 18px",cursor:"pointer",fontSize:13,fontWeight:700,
              fontFamily:"inherit",display:"flex",alignItems:"center",gap:6,
              boxShadow:"0 4px 16px rgba(230,57,70,.4)"
            }}>
              🛒 {cartCount} item{cartCount!==1?"s":""} · {fmt(user.country||"India",cartTotal)}
            </button>
          )}

          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{
              width:38,height:38,borderRadius:"50%",background:user.color,
              display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:13,fontWeight:800,flexShrink:0
            }}>{user.avatar}</div>
            <div style={{lineHeight:1.3}}>
              <div style={{fontSize:13,fontWeight:600}}>{user.name}</div>
              <div style={{display:"flex",alignItems:"center",gap:5}}>
                <RolePill role={user.role}/>
                {user.country && <Flag country={user.country}/>}
              </div>
            </div>
          </div>

          <button onClick={()=>{setUser(null);setCart({});}} style={{
            background:"rgba(255,255,255,.1)",color:"#fff",border:"none",
            borderRadius:8,padding:"6px 12px",cursor:"pointer",fontSize:12,fontFamily:"inherit"
          }}>⇄ Switch</button>
        </div>
      </nav>

      {/* MEMBER BANNER */}
      {user.role==="Member" && (
        <div style={{
          background:"linear-gradient(90deg,#5B4FE8,#8b85ff)",color:"#fff",
          padding:"9px 28px",fontSize:13,fontWeight:500,display:"flex",alignItems:"center",gap:8
        }}>
          <span>ℹ️</span>
          You are a <strong>Member</strong> — you can browse & add to cart, but <strong>checkout and cancel</strong> require Manager or Admin access.
        </div>
      )}

      {/* MAIN */}
      <main style={{maxWidth:"100%",width:"100%",padding:"32px 40px",animation:"fadeUp .35s ease",boxSizing:"border-box"}}>
        {page==="restaurants" && <RestaurantsPage user={user} cart={cart} onAdd={addToCart} onRemove={removeFromCart} toast={toast}/>}
        {page==="orders"      && <OrdersPage      user={user} orders={orders} onCancel={handleCancel}/>}
        {page==="payments"    && <PaymentsPage    user={user} payments={payments} setPayments={setPayments} toast={toast}/>}
        {page==="rbac"        && <RBACTable/>}
      </main>

      {/* CART SIDEBAR */}
      {cartOpen && (
        <CartSidebar
          cart={cart} user={user} payments={payments} allItems={allItems}
          onClose={()=>setCartOpen(false)}
          onCheckout={handleCheckout}
          onRemove={removeFromCart}
          onAdd={addToCart}
        />
      )}

      {/* TOAST */}
      {toastMsg && <Toast msg={toastMsg} onDone={()=>setToastMsg(null)}/>}
    </div>
  );
}
