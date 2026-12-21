import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, "data", "store.json");
const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

const read = () => JSON.parse(fs.readFileSync(DATA, "utf8"));
const write = (db) => fs.writeFileSync(DATA, JSON.stringify(db, null, 2));
const id = () => crypto.randomUUID();
const hash = (password, salt = crypto.randomBytes(16).toString("hex")) => ({
  salt, value: crypto.scryptSync(password, salt, 64).toString("hex")
});
const valid = (password, stored) => {
  const candidate = crypto.scryptSync(password, stored.salt, 64);
  return crypto.timingSafeEqual(candidate, Buffer.from(stored.value, "hex"));
};
const tokenFor = (user) => Buffer.from(JSON.stringify({ id:user.id, role:user.role })).toString("base64url");
function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  try {
    req.session = JSON.parse(Buffer.from(token, "base64url").toString());
    const user = read().users.find(u => u.id === req.session.id);
    if (!user) throw new Error("missing user");
    req.user = user; next();
  } catch { res.status(401).json({ message:"Please sign in to continue." }); }
}
function admin(req,res,next) {
  if (req.user?.role !== "admin") return res.status(403).json({message:"Admin access required."});
  next();
}
function seed() {
  const db = read();
  if (db.products.length) {
    const categoryMap={"Dairy":"Dairy Products","Bakery":"Bakery Products"};
    const allowed=["Fruits","Vegetables","Dry Fruits & Nuts","Dairy Products","Bakery Products","Snacks","Beverages","Frozen Food"];
    const counts={};
    db.products=db.products.map(p=>({...p,category:categoryMap[p.category]||p.category}))
      .filter(p=>allowed.includes(p.category))
      .filter(p=>{counts[p.category]=(counts[p.category]||0)+1;return counts[p.category]<=3;});
    write(db); return;
  }
  const catalog = [
  {
    "name": "Red Apples (1 kg)",
    "category": "Fruits",
    "price": 420,
    "image": "/images/apples.jpg",
    "description": "Crisp, juicy apples selected for everyday freshness."
  },
  {
    "name": "Bananas (1 dozen)",
    "category": "Fruits",
    "price": 220,
    "image": "/images/bananas.jpg",
    "description": "Naturally sweet bananas, perfect for snacks and smoothies."
  },
  {
    "name": "Fresh Oranges (1 kg)",
    "category": "Fruits",
    "price": 310,
    "image": "/images/oranges.jpg",
    "description": "Refreshing seasonal oranges packed with citrus flavour."
  },
  {
    "name": "Mangoes (1 kg)",
    "category": "Fruits",
    "price": 480,
    "image": "/images/mangoes.jpg",
    "description": "Sweet seasonal mangoes with rich flavour."
  },
  {
    "name": "Green Grapes (500 g)",
    "category": "Fruits",
    "price": 350,
    "image": "/images/mangoes.jpg",
    "description": "Fresh seedless grapes, sweet and refreshing."
  },
  {
    "name": "Strawberries (250 g)",
    "category": "Fruits",
    "price": 390,
    "image": "/images/apples.jpg",
    "description": "Bright, juicy strawberries for desserts and snacks."
  },
  {
    "name": "Pomegranate (1 kg)",
    "category": "Fruits",
    "price": 520,
    "image": "/images/apples.jpg",
    "description": "Ruby-red pomegranates with juicy seeds."
  },
  {
    "name": "Fresh Lemons (500 g)",
    "category": "Fruits",
    "price": 160,
    "image": "/images/oranges.jpg",
    "description": "Zesty lemons for drinks, marinades and cooking."
  },
  {
    "name": "Pears (1 kg)",
    "category": "Fruits",
    "price": 390,
    "image": "/images/apples.jpg",
    "description": "Sweet and delicate seasonal pears."
  },
  {
    "name": "Tomatoes (1 kg)",
    "category": "Vegetables",
    "price": 180,
    "image": "/images/tomatoes.jpg",
    "description": "Fresh red tomatoes for salads, sauces and cooking."
  },
  {
    "name": "Potatoes (1 kg)",
    "category": "Vegetables",
    "price": 130,
    "image": "/images/carrots.jpg",
    "description": "Everyday kitchen essential, carefully selected."
  },
  {
    "name": "Fresh Spinach (1 bunch)",
    "category": "Vegetables",
    "price": 100,
    "image": "/images/spinach.jpg",
    "description": "Leafy greens for healthy meals."
  },
  {
    "name": "Broccoli (500 g)",
    "category": "Vegetables",
    "price": 260,
    "image": "/images/broccoli.jpg",
    "description": "Fresh green broccoli florets."
  },
  {
    "name": "Carrots (1 kg)",
    "category": "Vegetables",
    "price": 170,
    "image": "/images/carrots.jpg",
    "description": "Crunchy carrots for salads and cooking."
  },
  {
    "name": "Cucumber (1 kg)",
    "category": "Vegetables",
    "price": 150,
    "image": "/images/spinach.jpg",
    "description": "Cool and crisp cucumbers."
  },
  {
    "name": "Red Onion (1 kg)",
    "category": "Vegetables",
    "price": 190,
    "image": "/images/tomatoes.jpg",
    "description": "Fresh onions for everyday cooking."
  },
  {
    "name": "Capsicum (500 g)",
    "category": "Vegetables",
    "price": 230,
    "image": "/images/tomatoes.jpg",
    "description": "Colourful bell peppers, crisp and fresh."
  },
  {
    "name": "Cauliflower (1 pc)",
    "category": "Vegetables",
    "price": 160,
    "image": "/images/broccoli.jpg",
    "description": "Fresh cauliflower for wholesome meals."
  },
  {
    "name": "Premium Almonds (250 g)",
    "category": "Dry Fruits & Nuts",
    "price": 690,
    "image": "/images/almonds.jpg",
    "description": "Crunchy premium almonds, rich in natural goodness."
  },
  {
    "name": "Kashmiri Walnuts (250 g)",
    "category": "Dry Fruits & Nuts",
    "price": 780,
    "image": "/images/walnuts.jpg",
    "description": "Quality walnut kernels with a rich nutty taste."
  },
  {
    "name": "Cashew Nuts (250 g)",
    "category": "Dry Fruits & Nuts",
    "price": 850,
    "image": "/images/cashews.jpg",
    "description": "Creamy whole cashews, perfect for snacking and desserts."
  },
  {
    "name": "Pistachios (250 g)",
    "category": "Dry Fruits & Nuts",
    "price": 920,
    "image": "/images/pistachios.jpg",
    "description": "Roasted-style premium pistachios."
  },
  {
    "name": "Peanuts (500 g)",
    "category": "Dry Fruits & Nuts",
    "price": 260,
    "image": "/images/nuts.jpg",
    "description": "Fresh crunchy peanuts for snacking."
  },
  {
    "name": "Hazelnuts (200 g)",
    "category": "Dry Fruits & Nuts",
    "price": 790,
    "image": "/images/nuts.jpg",
    "description": "Premium hazelnuts for baking and snacking."
  },
  {
    "name": "Mixed Nuts (250 g)",
    "category": "Dry Fruits & Nuts",
    "price": 890,
    "image": "/images/nuts.jpg",
    "description": "A delicious mix of almonds, cashews and nuts."
  },
  {
    "name": "Raisins (250 g)",
    "category": "Dry Fruits & Nuts",
    "price": 290,
    "image": "/images/nuts.jpg",
    "description": "Naturally sweet golden raisins."
  },
  {
    "name": "Dried Figs (250 g)",
    "category": "Dry Fruits & Nuts",
    "price": 520,
    "image": "/images/nuts.jpg",
    "description": "Soft dried figs with naturally sweet flavour."
  },
  {
    "name": "Dried Apricots (250 g)",
    "category": "Dry Fruits & Nuts",
    "price": 560,
    "image": "/images/nuts.jpg",
    "description": "Sun-dried apricots, ideal for a healthy snack."
  },
  {
    "name": "Ajwa Dates (500 g)",
    "category": "Dates",
    "price": 1450,
    "image": "/images/nuts.jpg",
    "description": "Premium soft Ajwa dates."
  },
  {
    "name": "Medjool Dates (500 g)",
    "category": "Dates",
    "price": 1250,
    "image": "/images/nuts.jpg",
    "description": "Large, soft and naturally caramel-sweet dates."
  },
  {
    "name": "Mabroom Dates (500 g)",
    "category": "Dates",
    "price": 980,
    "image": "/images/nuts.jpg",
    "description": "Delicious chewy Mabroom dates."
  },
  {
    "name": "Kalmi Dates (500 g)",
    "category": "Dates",
    "price": 620,
    "image": "/images/nuts.jpg",
    "description": "Everyday quality Kalmi dates."
  },
  {
    "name": "Premium Date Gift Box",
    "category": "Dates",
    "price": 1850,
    "image": "/images/nuts.jpg",
    "description": "A beautiful selection of premium dates."
  },
  {
    "name": "Chia Seeds (200 g)",
    "category": "Seeds",
    "price": 320,
    "image": "/images/nuts.jpg",
    "description": "Versatile chia seeds for smoothies and breakfast."
  },
  {
    "name": "Pumpkin Seeds (200 g)",
    "category": "Seeds",
    "price": 390,
    "image": "/images/broccoli.jpg",
    "description": "Crunchy pumpkin seeds for salads and snacks."
  },
  {
    "name": "Sunflower Seeds (200 g)",
    "category": "Seeds",
    "price": 280,
    "image": "/images/nuts.jpg",
    "description": "Nutritious sunflower kernels."
  },
  {
    "name": "Flax Seeds (250 g)",
    "category": "Seeds",
    "price": 210,
    "image": "/images/nuts.jpg",
    "description": "Everyday flax seeds for wholesome meals."
  },
  {
    "name": "Farm Fresh Milk (1 L)",
    "category": "Dairy",
    "price": 270,
    "image": "/images/oranges.jpg",
    "description": "Fresh milk for your daily routine."
  },
  {
    "name": "Free Range Eggs (12)",
    "category": "Dairy",
    "price": 420,
    "image": "/images/mangoes.jpg",
    "description": "A dozen quality eggs for your kitchen."
  },
  {
    "name": "Plain Yogurt (500 g)",
    "category": "Dairy",
    "price": 190,
    "image": "/images/spinach.jpg",
    "description": "Creamy plain yogurt."
  },
  {
    "name": "Cheddar Cheese (200 g)",
    "category": "Dairy",
    "price": 590,
    "image": "/images/tomatoes.jpg",
    "description": "Rich cheddar cheese for sandwiches and snacks."
  },
  {
    "name": "Butter (200 g)",
    "category": "Dairy",
    "price": 420,
    "image": "/images/broccoli.jpg",
    "description": "Creamy butter for breakfast and baking."
  },
  {
    "name": "Fresh Cream (200 ml)",
    "category": "Dairy",
    "price": 230,
    "image": "/images/carrots.jpg",
    "description": "Smooth fresh cream for cooking and desserts."
  },
  {
    "name": "White Bread",
    "category": "Bakery",
    "price": 170,
    "image": "/images/nuts.jpg",
    "description": "Soft, freshly baked bread."
  },
  {
    "name": "Whole Wheat Bread",
    "category": "Bakery",
    "price": 210,
    "image": "/images/dairy.jpg",
    "description": "Wholesome whole wheat loaf."
  },
  {
    "name": "Butter Croissants (2 pcs)",
    "category": "Bakery",
    "price": 320,
    "image": "/images/bakery.jpg",
    "description": "Flaky, buttery bakery-fresh croissants."
  },
  {
    "name": "Chocolate Muffins (2 pcs)",
    "category": "Bakery",
    "price": 280,
    "image": "/images/pantry.jpg",
    "description": "Soft chocolate muffins."
  },
  {
    "name": "Burger Buns (4 pcs)",
    "category": "Bakery",
    "price": 190,
    "image": "/images/apples.jpg",
    "description": "Soft buns for homemade burgers."
  },
  {
    "name": "Chicken Breast (500 g)",
    "category": "Meat & Poultry",
    "price": 520,
    "image": "/images/bananas.jpg",
    "description": "Fresh chilled chicken breast."
  },
  {
    "name": "Chicken Whole (1 kg)",
    "category": "Meat & Poultry",
    "price": 490,
    "image": "/images/oranges.jpg",
    "description": "Fresh whole chicken, cleaned and packed."
  },
  {
    "name": "Chicken Mince (500 g)",
    "category": "Meat & Poultry",
    "price": 560,
    "image": "/images/oranges.jpg",
    "description": "Fresh minced chicken."
  },
  {
    "name": "Beef Boneless (500 g)",
    "category": "Meat & Poultry",
    "price": 890,
    "image": "/images/oranges.jpg",
    "description": "Quality boneless beef cuts."
  },
  {
    "name": "Beef Mince (500 g)",
    "category": "Meat & Poultry",
    "price": 820,
    "image": "/images/oranges.jpg",
    "description": "Fresh beef mince for everyday recipes."
  },
  {
    "name": "Frozen French Fries (750 g)",
    "category": "Frozen Food",
    "price": 420,
    "image": "/images/mangoes.jpg",
    "description": "Golden crispy fries, ready to cook."
  },
  {
    "name": "Frozen Peas (500 g)",
    "category": "Frozen Food",
    "price": 260,
    "image": "/images/spinach.jpg",
    "description": "Convenient frozen green peas."
  },
  {
    "name": "Chicken Nuggets (500 g)",
    "category": "Frozen Food",
    "price": 650,
    "image": "/images/tomatoes.jpg",
    "description": "Crispy chicken nuggets."
  },
  {
    "name": "Frozen Paratha (5 pcs)",
    "category": "Frozen Food",
    "price": 390,
    "image": "/images/broccoli.jpg",
    "description": "Ready-to-cook flaky parathas."
  },
  {
    "name": "Basmati Rice (1 kg)",
    "category": "Pantry",
    "price": 460,
    "image": "/images/carrots.jpg",
    "description": "Aromatic rice for everyday meals."
  },
  {
    "name": "Whole Wheat Flour (5 kg)",
    "category": "Pantry",
    "price": 780,
    "image": "/images/nuts.jpg",
    "description": "A pantry staple for fresh homemade roti."
  },
  {
    "name": "Sugar (1 kg)",
    "category": "Pantry",
    "price": 175,
    "image": "/images/dairy.jpg",
    "description": "Fine quality white sugar."
  },
  {
    "name": "Cooking Oil (1 L)",
    "category": "Pantry",
    "price": 560,
    "image": "/images/bakery.jpg",
    "description": "Everyday cooking oil."
  },
  {
    "name": "Red Lentils (1 kg)",
    "category": "Pantry",
    "price": 360,
    "image": "/images/nuts.jpg",
    "description": "Clean, quality red lentils."
  },
  {
    "name": "Chickpeas (1 kg)",
    "category": "Pantry",
    "price": 390,
    "image": "/images/nuts.jpg",
    "description": "Premium chickpeas for wholesome meals."
  },
  {
    "name": "Pasta (500 g)",
    "category": "Pantry",
    "price": 260,
    "image": "/images/pantry.jpg",
    "description": "Italian-style pasta for quick meals."
  },
  {
    "name": "Oats (500 g)",
    "category": "Pantry",
    "price": 420,
    "image": "/images/apples.jpg",
    "description": "A wholesome breakfast pantry essential."
  },
  {
    "name": "Red Chilli Powder (100 g)",
    "category": "Spices",
    "price": 140,
    "image": "/images/bananas.jpg",
    "description": "Aromatic ground red chilli."
  },
  {
    "name": "Turmeric Powder (100 g)",
    "category": "Spices",
    "price": 120,
    "image": "/images/oranges.jpg",
    "description": "Bright turmeric for everyday cooking."
  },
  {
    "name": "Cumin Seeds (100 g)",
    "category": "Spices",
    "price": 180,
    "image": "/images/bananas.jpg",
    "description": "Fragrant whole cumin seeds."
  },
  {
    "name": "Garam Masala (100 g)",
    "category": "Spices",
    "price": 210,
    "image": "/images/bananas.jpg",
    "description": "A balanced blend of warming spices."
  },
  {
    "name": "Salted Potato Chips (Large)",
    "category": "Snacks",
    "price": 180,
    "image": "/images/mangoes.jpg",
    "description": "Crispy salted potato chips."
  },
  {
    "name": "Chocolate Cookies (Pack)",
    "category": "Snacks",
    "price": 240,
    "image": "/images/spinach.jpg",
    "description": "Crunchy chocolate cookies."
  },
  {
    "name": "Mixed Nimko (200 g)",
    "category": "Snacks",
    "price": 220,
    "image": "/images/tomatoes.jpg",
    "description": "A savoury crunchy snack mix."
  },
  {
    "name": "Granola (300 g)",
    "category": "Snacks",
    "price": 490,
    "image": "/images/apples.jpg",
    "description": "Crunchy granola for breakfast."
  },
  {
    "name": "Orange Juice (1 L)",
    "category": "Beverages",
    "price": 320,
    "image": "/images/broccoli.jpg",
    "description": "A refreshing fruit drink."
  },
  {
    "name": "Mineral Water (1.5 L)",
    "category": "Beverages",
    "price": 100,
    "image": "/images/carrots.jpg",
    "description": "Clean drinking water."
  },
  {
    "name": "Green Tea (25 bags)",
    "category": "Beverages",
    "price": 390,
    "image": "/images/nuts.jpg",
    "description": "Refreshing green tea."
  },
  {
    "name": "Ground Coffee (100 g)",
    "category": "Beverages",
    "price": 620,
    "image": "/images/dairy.jpg",
    "description": "Rich aroma for your coffee break."
  },
  {
    "name": "Mango Drink (1 L)",
    "category": "Beverages",
    "price": 260,
    "image": "/images/bakery.jpg",
    "description": "Sweet mango-flavoured drink."
  },
  {
    "name": "Baby Wipes (Pack)",
    "category": "Baby Care",
    "price": 390,
    "image": "/images/pantry.jpg",
    "description": "Gentle everyday baby wipes."
  },
  {
    "name": "Baby Cereal (300 g)",
    "category": "Baby Care",
    "price": 680,
    "image": "/images/pantry.jpg",
    "description": "A convenient baby food cereal option."
  },
  {
    "name": "Baby Diapers (Small Pack)",
    "category": "Baby Care",
    "price": 790,
    "image": "/images/pantry.jpg",
    "description": "Comfortable baby diapers."
  },
  {
    "name": "Healthy Nuts Gift Box",
    "category": "Gift Hampers",
    "price": 2200,
    "image": "/images/nuts.jpg",
    "description": "A thoughtful hamper of premium nuts."
  },
  {
    "name": "Dates & Dry Fruits Hamper",
    "category": "Gift Hampers",
    "price": 2850,
    "image": "/images/bananas.jpg",
    "description": "A gift-ready selection of dates and dry fruits."
  },
  {
    "name": "Fresh Fruit Basket",
    "category": "Gift Hampers",
    "price": 1950,
    "image": "/images/apples.jpg",
    "description": "A colourful basket of seasonal fresh fruit."
  }
];
  const categoryMap={"Dairy":"Dairy Products","Bakery":"Bakery Products"};
  const allowed=["Fruits","Vegetables","Dry Fruits & Nuts","Dairy Products","Bakery Products","Snacks","Beverages","Frozen Food"];
  const counts={};
  const products=catalog.map(p=>({...p,category:categoryMap[p.category]||p.category}))
    .filter(p=>allowed.includes(p.category))
    .filter(p=>{counts[p.category]=(counts[p.category]||0)+1;return counts[p.category]<=3;})
    .map((p,i)=>({...p,id:id(),stock:20,featured:i<8,active:true}));
  db.products=products;
  db.users.push(
    {id:id(),name:"Grocery Store Admin",email:"admin@grocerygo.local",password:hash("Admin123!"),role:"admin"},
    {id:id(),name:"Demo Customer",email:"customer@grocerygo.local",password:hash("Customer123!"),role:"customer"}
  );
  write(db);
}
seed();

app.get("/api/health",(_,res)=>res.json({ok:true,service:"Grocery Store API"}));
app.get("/api/products",(req,res)=>{
  const db=read(); let items=db.products.filter(p=>p.active);
  if(req.query.category && req.query.category!=="All") items=items.filter(p=>p.category===req.query.category);
  if(req.query.q) items=items.filter(p=>(p.name+" "+p.category).toLowerCase().includes(String(req.query.q).toLowerCase()));
  if(req.query.sort==="low") items.sort((a,b)=>a.price-b.price);
  if(req.query.sort==="high") items.sort((a,b)=>b.price-a.price);
  res.json(items);
});
app.get("/api/categories",(_,res)=>res.json(["All","Fruits","Vegetables","Dry Fruits & Nuts","Dairy Products","Bakery Products","Snacks","Beverages","Frozen Food"]));
app.post("/api/auth/register",(req,res)=>{
  const {name,email,password}=req.body||{};
  if(!name||!email||!password||String(password).length<8) return res.status(400).json({message:"Enter name, email and a password of at least 8 characters."});
  const db=read(); if(db.users.some(u=>u.email===String(email).toLowerCase())) return res.status(409).json({message:"Email is already registered."});
  const user={id:id(),name:String(name),email:String(email).toLowerCase(),password:hash(String(password)),role:"customer"};
  db.users.push(user); write(db); res.status(201).json({token:tokenFor(user),user:{id:user.id,name:user.name,email:user.email,role:user.role}});
});
app.post("/api/auth/login",(req,res)=>{
  const {email,password}=req.body||{}; const user=read().users.find(u=>u.email===String(email||"").toLowerCase());
  if(!user||!valid(String(password||""),user.password)) return res.status(401).json({message:"Email or password is incorrect."});
  res.json({token:tokenFor(user),user:{id:user.id,name:user.name,email:user.email,role:user.role}});
});
app.get("/api/auth/me",auth,(req,res)=>res.json({id:req.user.id,name:req.user.name,email:req.user.email,role:req.user.role}));
app.post("/api/orders",auth,(req,res)=>{
  const {items,address,phone}=req.body||{};
  if(!Array.isArray(items)||!items.length||!address||!phone) return res.status(400).json({message:"Cart, delivery address and phone are required."});
  const db=read(); let total=0; const lines=[];
  for(const line of items){
    const p=db.products.find(x=>x.id===line.productId&&x.active);
    const qty=Math.max(1,Math.min(99,Number(line.quantity)||1));
    if(!p||p.stock<qty) return res.status(400).json({message:`${p?.name||"A product"} is unavailable or has insufficient stock.`});
    p.stock-=qty; total+=p.price*qty; lines.push({productId:p.id,name:p.name,price:p.price,quantity:qty,image:p.image});
  }
  const order={id:id(),userId:req.user.id,customerName:req.user.name,items:lines,total,address,phone,status:"Received",createdAt:new Date().toISOString()};
  db.orders.unshift(order); write(db); res.status(201).json(order);
});
app.get("/api/orders",auth,(req,res)=>res.json(read().orders.filter(o=>req.user.role==="admin"||o.userId===req.user.id)));
app.get("/api/admin/products",auth,admin,(_,res)=>res.json(read().products));
app.post("/api/admin/products",auth,admin,(req,res)=>{
  const {name,category,price,image,description,stock}=req.body||{};
  if(!name||!category||!(Number(price)>0)) return res.status(400).json({message:"Name, category and valid price are required."});
  const db=read(); const p={id:id(),name,category,price:Number(price),image:image||"/images/bananas.jpg",description:description||"",stock:Number(stock)||0,featured:false,active:true};
  db.products.push(p); write(db); res.status(201).json(p);
});
app.put("/api/admin/products/:id",auth,admin,(req,res)=>{
  const db=read(), p=db.products.find(x=>x.id===req.params.id); if(!p)return res.status(404).json({message:"Product not found."});
  Object.assign(p,req.body,{price:Number(req.body.price??p.price),stock:Number(req.body.stock??p.stock)}); write(db); res.json(p);
});
app.delete("/api/admin/products/:id",auth,admin,(req,res)=>{
  const db=read(), p=db.products.find(x=>x.id===req.params.id); if(!p)return res.status(404).json({message:"Product not found."});
  p.active=false; write(db); res.json({message:"Product removed."});
});
app.patch("/api/admin/orders/:id",auth,admin,(req,res)=>{
  const db=read(), o=db.orders.find(x=>x.id===req.params.id); if(!o)return res.status(404).json({message:"Order not found."});
  const allowed=["Received","Confirmed","Packed","Out for delivery","Delivered","Cancelled"];
  if(!allowed.includes(req.body.status))return res.status(400).json({message:"Invalid status."});
  o.status=req.body.status; write(db); res.json(o);
});
const PORT=5000;
app.listen(PORT,()=>console.log(`Grocery Store API running at http://localhost:${PORT}`));
