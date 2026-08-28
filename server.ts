import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/test-email", async (req, res) => {
    const { email, password, to } = req.body;
    
    if (!email || !password || !to) {
      return res.status(400).json({ error: "Faltan datos de configuración." });
    }

    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: email,
          pass: password,
        },
      });

      await transporter.verify();
      await transporter.sendMail({
        from: email,
        to: to,
        subject: "Test de Configuración SMTP - Elim TV Stream",
        text: "Si recibes este correo, la configuración de tu contraseña de aplicación de Google es correcta.",
      });

      res.json({ success: true, message: "Correo enviado exitosamente." });
    } catch (error: any) {
      console.error("Error sending email:", error);
      res.status(500).json({ error: error.message || "Error al enviar el correo." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
