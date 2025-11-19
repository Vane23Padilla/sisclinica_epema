export const template = ({ code }: { code: string }) => {
  return `
  <!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Código de verificación - SISCLINICA</title>
    <style>
      body {
        background-color: #f4f6f8;
        font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
        margin: 0;
        padding: 0;
      }
      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }
      .header {
        background-color: #004aad;
        color: #ffffff;
        text-align: center;
        padding: 24px 16px;
      }
      .header h1 {
        margin: 0;
        font-size: 22px;
      }
      .content {
        padding: 32px 24px;
        text-align: center;
        color: #333333;
      }
      .content p {
        margin: 12px 0;
        line-height: 1.5;
      }
      .code {
        display: inline-block;
        background-color: #f1f4ff;
        color: #004aad;
        font-size: 26px;
        letter-spacing: 4px;
        font-weight: bold;
        padding: 12px 24px;
        border-radius: 8px;
        margin: 24px 0;
      }
      .footer {
        background-color: #f9fafb;
        color: #888888;
        font-size: 13px;
        text-align: center;
        padding: 16px;
        border-top: 1px solid #eeeeee;
      }
      .footer a {
        color: #004aad;
        text-decoration: none;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>SISCLINICA - Epema</h1>
      </div>
      <div class="content">
        <p>Hola,</p>
        <p>
          Has solicitado un código de verificación para acceder a tu cuenta en
          <strong>SISCLINICA</strong>.
        </p>
        <p>Tu código de verificación es:</p>
        <div class="code">${code}</div>
        <p>
          Este código es válido por los próximos <strong>10 minutos</strong>.  
          Si no solicitaste este código, puedes ignorar este mensaje.
        </p>
      </div>
      <div class="footer">
        <p>
          © 2025 Epema | Sistema SISCLINICA<br />
          Este correo se envió automáticamente, por favor no respondas.
        </p>
        <p>
          <a href="https://epema.com">epema.com</a>
        </p>
      </div>
    </div>
  </body>
</html>

    `;
};
