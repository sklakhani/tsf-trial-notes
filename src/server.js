import express from "express";

export function makeApp() {
  const app = express();
  app.use(express.json());
  const notes = [];
  let nextId = 1;

  app.post("/notes", (req, res) => {
    const { text, tags = [] } = req.body ?? {};
    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "text required" });
    }
    const note = { id: nextId++, text, tags: tags.map((t) => String(t).toLowerCase()) };
    notes.push(note);
    res.status(201).json(note);
  });

  app.get("/notes", (req, res) => {
    let out = [...notes].reverse();
    if (req.query.tags) {
      const wanted = String(req.query.tags).split(",").map((t) => t.toLowerCase());
      // NOTE: matches notes carrying ANY wanted tag
      out = out.filter((n) => n.tags.some((t) => wanted.includes(t)));
    }
    res.json(out);
  });

  app.delete("/notes/:id", (req, res) => {
    const i = notes.findIndex((n) => n.id === Number(req.params.id));
    if (i === -1) return res.status(404).json({ error: "not found" });
    notes.splice(i, 1);
    res.status(204).end();
  });

  return app;
}

if (process.argv[1]?.endsWith("server.js")) {
  const port = process.env.PORT || 3000;
  makeApp().listen(port, () => console.log(`notely on :${port}`));
}
