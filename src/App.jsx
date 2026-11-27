import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  Link,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { products, categories, categoryEmoji, fmt } from "./data/products.js";

/* ---------- Cart context (LocalStorage) ---------- */
const Ctx = createContext();
const useShop = () => useContext(Ctx);

function Provider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("om-cart")) || [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState("");
  useEffect(() => {
    localStorage.setItem("om-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 2000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const add = (id, qty = 1) => {
    setCart((c) =>
      c.find((i) => i.id === id)
        ? c.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i))
        : [...c, { id, qty }],
    );
    setToast("Тауар себетке қосылды!");
  };
  const setQty = (id, qty) =>
    setCart((c) =>
      c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)),
    );
  const remove = (id) => setCart((c) => c.filter((i) => i.id !== id));
  const clear = () => setCart([]);
  const lines = cart.map((i) => ({
    ...products.find((p) => p.id === i.id),
    qty: i.qty,
  }));
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const [search, setSearch] = useState("");

  return (
    <Ctx.Provider
      value={{
        add,
        setQty,
        remove,
        clear,
        lines,
        count,
        total,
        search,
        setSearch,
      }}
    >
      {children}
      {toast && <div className="toast">{toast}</div>}
    </Ctx.Provider>
  );
}

/* ---------- Components ---------- */
const Stars = ({ n }) => (
  <span className="stars">
    {"★".repeat(n)}
    {"☆".repeat(5 - n)}
  </span>
);

function Header() {
  const { count, search, setSearch } = useShop();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const go = () => setOpen(false);
  return (
    <header className="header">
      <div className="container row">
        <Link to="/" className="logo">
          ONLINE MARKET
        </Link>
        <nav className={"nav" + (open ? " open" : "")}>
          <Link to="/" onClick={go}>
            Басты бет
          </Link>
          <Link to="/products" onClick={go}>
            Тауарлар
          </Link>
          <Link to="/categories" onClick={go}>
            Категориялар
          </Link>
          <Link to="/about" onClick={go}>
            Біз туралы
          </Link>
          <Link to="/contact" onClick={go}>
            Байланыс
          </Link>
        </nav>
        <div className="search">
          <input
            placeholder="🔍 Тауар іздеу..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              nav("/products");
            }}
          />
        </div>
        <div className="actions">
          <Link to="/products" className="icon-link" title="Таңдаулылар">
            ♡
          </Link>
          <Link to="/cart" className="icon-link">
            🛒 Cart{count > 0 && <span className="badge">{count}</span>}
          </Link>
          <Link to="/login" className="icon-link">
            👤 Login
          </Link>
        </div>
        <button
          className="burger"
          onClick={() => setOpen(!open)}
          aria-label="Меню"
        >
          ☰
        </button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="cols">
          <div>
            <h4>Online Market</h4>
            <p>
              Электроника, киім және үйге арналған тауарлардың заманауи
              интернет-дүкені.
            </p>
          </div>
          <div>
            <h4>Навигация</h4>
            <ul>
              <li>
                <Link to="/">Басты бет</Link>
              </li>
              <li>
                <Link to="/products">Тауарлар</Link>
              </li>
              <li>
                <Link to="/categories">Категориялар</Link>
              </li>
              <li>
                <Link to="/about">Біз туралы</Link>
              </li>
              <li>
                <Link to="/contact">Байланыс</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Байланыс</h4>
            <ul>
              <li>+7 777 123 45 67</li>
              <li>info@onlinemarket.kz</li>
              <li>Алматы қ., Абай даңғылы 1</li>
            </ul>
          </div>
          <div>
            <h4>Әлеуметтік желілер</h4>
            <ul>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a href="https://t.me" target="_blank" rel="noreferrer">
                  Telegram
                </a>
              </li>
              <li>
                <a href="https://facebook.com" target="_blank" rel="noreferrer">
                  Facebook
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="copy">© 2026 Online Market. Барлық құқықтар қорғалған.</p>
      </div>
    </footer>
  );
}

function ProductCard({ p }) {
  const { add } = useShop();
  return (
    <div className="card">
      <Link to={`/product/${p.id}`}>
        <img src={p.image} alt={p.name} loading="lazy" />
      </Link>
      <div className="body">
        <strong>{p.name}</strong>
        <div>
          <span className="price">{fmt(p.price)}</span>
          {p.discount > 0 && <span className="old">{fmt(p.oldPrice)}</span>}
        </div>
        <div>
          {p.discount > 0 && <span className="disc">-{p.discount}%</span>}{" "}
          <Stars n={p.rating} />
        </div>
        <div className="btns">
          <button className="btn" onClick={() => add(p.id)}>
            Себетке қосу
          </button>
          <Link className="btn ghost" to={`/product/${p.id}`}>
            Толық ақпарат
          </Link>
        </div>
      </div>
    </div>
  );
}

const CategoryCard = ({ name, i }) => (
  <Link to={`/products?cat=${encodeURIComponent(name)}`} className="cat">
    <span>{categoryEmoji[i]}</span>
    {name}
  </Link>
);

/* ---------- Pages ---------- */
function Home() {
  const popular = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const fresh = products.filter((p) => p.isNew).slice(0, 4);
  const deals = [...products]
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 4);
  return (
    <div className="container">
      <section className="hero">
        <h1>Online Market — Барлығы бір жерде!</h1>
        <p>Мыңдаған тауар, жылдам жеткізу және ыңғайлы төлем.</p>
        <Link to="/products" className="btn">
          Тауарларды көру
        </Link>
      </section>
      <section className="section">
        <h2>Категориялар</h2>
        <div className="grid">
          {categories.map((c, i) => (
            <CategoryCard key={c} name={c} i={i} />
          ))}
        </div>
      </section>
      <section className="section">
        <h2>Танымал тауарлар</h2>
        <div className="grid">
          {popular.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>
      <section className="section">
        <h2>Жаңа тауарлар</h2>
        <div className="grid">
          {fresh.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>
      <section className="section">
        <h2>Арнайы ұсыныстар</h2>
        <div className="grid">
          {deals.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>
      <section className="section">
        <h2>Біздің артықшылықтар</h2>
        <div className="perks">
          {[
            ["🚚", "Жылдам жеткізу"],
            ["🛡️", "Сапа кепілдігі"],
            ["💳", "Ыңғайлы төлем"],
            ["↩️", "14 күнде қайтару"],
          ].map(([i, t]) => (
            <div className="perk" key={t}>
              <div style={{ fontSize: 30 }}>{i}</div>
              <strong>{t}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Categories() {
  return (
    <div className="container section">
      <h2>Категориялар</h2>
      <div className="grid">
        {categories.map((c, i) => (
          <CategoryCard key={c} name={c} i={i} />
        ))}
      </div>
    </div>
  );
}

function Products() {
  const { search } = useShop();
  const [params] = useSearchParams();
  const [cat, setCat] = useState(params.get("cat") || "");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState("");
  useEffect(() => {
    setCat(params.get("cat") || "");
  }, [params]);

  const list = useMemo(() => {
    let r = products.filter(
      (p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (!cat || p.category === cat) &&
        (min === "" || p.price >= +min) &&
        (max === "" || p.price <= +max) &&
        p.rating >= rating &&
        (sort !== "new" || p.isNew) &&
        (sort !== "sale" || p.discount > 0),
    );
    if (sort === "asc") r = [...r].sort((a, b) => a.price - b.price);
    if (sort === "desc") r = [...r].sort((a, b) => b.price - a.price);
    return r;
  }, [search, cat, min, max, rating, sort]);

  return (
    <div className="container layout">
      <aside className="panel">
        <label>
          Категория
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Барлығы</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Минималды баға
          <input
            type="number"
            value={min}
            onChange={(e) => setMin(e.target.value)}
          />
        </label>
        <label>
          Максималды баға
          <input
            type="number"
            value={max}
            onChange={(e) => setMax(e.target.value)}
          />
        </label>
        <label>
          Рейтинг
          <select value={rating} onChange={(e) => setRating(+e.target.value)}>
            <option value={0}>Кез келген</option>
            <option value={3}>3★ және жоғары</option>
            <option value={4}>4★ және жоғары</option>
            <option value={5}>5★</option>
          </select>
        </label>
        <label>
          Сұрыптау
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Әдепкі</option>
            <option value="asc">Бағасы өсу ретімен</option>
            <option value="desc">Бағасы кему ретімен</option>
            <option value="new">Жаңа тауарлар</option>
            <option value="sale">Жеңілдіктер</option>
          </select>
        </label>
        <button
          className="btn ghost"
          onClick={() => {
            setCat("");
            setMin("");
            setMax("");
            setRating(0);
            setSort("");
          }}
        >
          Тазалау
        </button>
      </aside>
      <div>
        <h2 style={{ marginBottom: 14 }}>Тауарлар ({list.length})</h2>
        {list.length ? (
          <div className="grid">
            {list.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <div className="empty">
            Ештеңе табылмады. Іздеуді немесе сүзгіні өзгертіп көріңіз.
          </div>
        )}
      </div>
    </div>
  );
}

function ProductDetails() {
  const { id } = useParams();
  const p = products.find((x) => x.id === +id);
  const { add } = useShop();
  const nav = useNavigate();
  const [q, setQ] = useState(1);
  if (!p)
    return (
      <div className="container section">
        <div className="empty">
          Тауар табылмады. <Link to="/products">Тауарларға оралу</Link>
        </div>
      </div>
    );
  return (
    <div className="container details">
      <img src={p.image.replace("600/450", "800/600")} alt={p.name} />
      <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
        <h1>{p.name}</h1>
        <Stars n={p.rating} />
        <div>
          <span className="price" style={{ fontSize: 26 }}>
            {fmt(p.price)}
          </span>
          {p.discount > 0 && (
            <>
              <span className="old">{fmt(p.oldPrice)}</span>{" "}
              <span className="disc">-{p.discount}%</span>
            </>
          )}
        </div>
        <p>{p.description}</p>
        <p>
          Қолжетімді саны: <strong>{p.stock}</strong>
        </p>
        <ul style={{ paddingLeft: 18 }}>
          {p.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="qty">
          <button onClick={() => setQ(Math.max(1, q - 1))}>−</button>
          <strong>{q}</strong>
          <button onClick={() => setQ(Math.min(p.stock, q + 1))}>+</button>
        </div>
        <button className="btn" onClick={() => add(p.id, q)}>
          Себетке қосу
        </button>
        <button
          className="btn ghost"
          onClick={() => {
            add(p.id, q);
            nav("/checkout");
          }}
        >
          Сатып алу
        </button>
      </div>
    </div>
  );
}

function Cart() {
  const { lines, count, total, setQty, remove } = useShop();
  if (!lines.length)
    return (
      <div className="container section">
        <div className="empty">
          <h2>Себетіңіз бос</h2>
          <br />
          <Link to="/products" className="btn">
            Сатып алуды бастау
          </Link>
        </div>
      </div>
    );
  return (
    <div className="container cart">
      <div>
        {lines.map((l) => (
          <div className="item" key={l.id}>
            <img src={l.image} alt={l.name} />
            <div>
              <strong>{l.name}</strong>
              <div>{fmt(l.price)}</div>
              <div className="qty" style={{ marginTop: 6 }}>
                <button onClick={() => setQty(l.id, l.qty - 1)}>−</button>
                <span>{l.qty}</span>
                <button onClick={() => setQty(l.id, l.qty + 1)}>+</button>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <strong>{fmt(l.price * l.qty)}</strong>
              <br />
              <button className="del" onClick={() => remove(l.id)}>
                Өшіру
              </button>
            </div>
          </div>
        ))}
      </div>
      <aside className="panel">
        <div>
          Тауарлар саны: <strong>{count}</strong>
        </div>
        <div>
          Жалпы баға:
          <div className="price" style={{ fontSize: 24 }}>
            {fmt(total)}
          </div>
        </div>
        <Link to="/checkout" className="btn block">
          Тапсырысты рәсімдеу
        </Link>
      </aside>
    </div>
  );
}

function Checkout() {
  const { lines, total, clear } = useShop();
  const [done, setDone] = useState(false);
  const [f, setF] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    address: "",
    delivery: "Курьер",
    pay: "Kaspi",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  if (done)
    return (
      <div className="container section">
        <div className="done">
          <div className="tick">✔</div>
          <h2>Тапсырысыңыз сәтті қабылданды!</h2>
          <p style={{ margin: "10px 0 20px" }}>
            Жақын арада менеджер сізбен байланысады.
          </p>
          <Link to="/" className="btn">
            Басты бетке
          </Link>
        </div>
      </div>
    );
  if (!lines.length)
    return (
      <div className="container section">
        <div className="empty">
          <h2>Себетіңіз бос</h2>
          <br />
          <Link to="/products" className="btn">
            Сатып алуды бастау
          </Link>
        </div>
      </div>
    );
  const submit = (e) => {
    e.preventDefault();
    clear();
    setDone(true);
  };
  return (
    <div className="container cart">
      <form className="form" onSubmit={submit}>
        <h2>Тапсырысты рәсімдеу</h2>
        <input
          required
          placeholder="Аты-жөні"
          value={f.name}
          onChange={set("name")}
        />
        <input
          required
          type="tel"
          placeholder="Телефон нөмірі"
          value={f.phone}
          onChange={set("phone")}
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={f.email}
          onChange={set("email")}
        />
        <input
          required
          placeholder="Қала"
          value={f.city}
          onChange={set("city")}
        />
        <input
          required
          placeholder="Мекенжай"
          value={f.address}
          onChange={set("address")}
        />
        <select value={f.delivery} onChange={set("delivery")}>
          <option>Курьер</option>
          <option>Самовывоз</option>
        </select>
        <select value={f.pay} onChange={set("pay")}>
          <option>Kaspi</option>
          <option>Банктік карта</option>
          <option>Қолма-қол төлем</option>
        </select>
        <button className="btn">Тапсырысты растау</button>
      </form>
      <aside className="panel">
        <strong>Тапсырыс</strong>
        {lines.map((l) => (
          <div key={l.id}>
            {l.name} × {l.qty}
          </div>
        ))}
        <div className="price">{fmt(total)}</div>
      </aside>
    </div>
  );
}

function Auth({ register }) {
  const nav = useNavigate();
  const [err, setErr] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const d = new FormData(e.target);
    if (register && d.get("password") !== d.get("confirm"))
      return setErr("Құпия сөздер сәйкес емес");
    nav("/");
  };
  return (
    <form className="form center" onSubmit={submit}>
      <h2>{register ? "Тіркелу" : "Кіру"}</h2>
      {register && <input name="name" required placeholder="Аты-жөні" />}
      <input name="email" type="email" required placeholder="Email" />
      {register && (
        <input name="phone" type="tel" required placeholder="Телефон" />
      )}
      <input
        name="password"
        type="password"
        required
        minLength={6}
        placeholder="Password"
      />
      {register && (
        <input
          name="confirm"
          type="password"
          required
          placeholder="Password confirmation"
        />
      )}
      {err && <div style={{ color: "#e11d48" }}>{err}</div>}
      <button className="btn">{register ? "Тіркелу" : "Кіру"}</button>
      {register ? (
        <Link to="/login">Аккаунт бар ма? Кіру</Link>
      ) : (
        <>
          <a
            href="#/login"
            onClick={(e) => {
              e.preventDefault();
              alert("Қалпына келтіру сілтемесі email-ға жіберіледі (демо).");
            }}
          >
            Құпия сөзді ұмыттыңыз ба?
          </a>
          <span>
            Тіркелмегенсіз бе?{" "}
            <Link to="/register" style={{ color: "var(--blue)" }}>
              Тіркелу
            </Link>
          </span>
        </>
      )}
    </form>
  );
}

const Info = ({ title, children }) => (
  <div className="container section">
    <div className="panel">
      <h2>{title}</h2>
      {children}
    </div>
  </div>
);

export default function App() {
  return (
    <Provider>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth register />} />
          <Route
            path="/about"
            element={
              <Info title="Біз туралы">
                <p>
                  Online Market — сапалы тауарларды қолжетімді бағамен ұсынатын
                  интернет-дүкен.
                </p>
              </Info>
            }
          />
          <Route
            path="/contact"
            element={
              <Info title="Байланыс">
                <p>Тел: +7 777 123 45 67</p>
                <p>Email: info@onlinemarket.kz</p>
              </Info>
            }
          />
          <Route
            path="*"
            element={
              <Info title="Бет табылмады">
                <Link to="/" className="btn">
                  Басты бет
                </Link>
              </Info>
            }
          />
        </Routes>
      </main>
      <Footer />
    </Provider>
  );
}
