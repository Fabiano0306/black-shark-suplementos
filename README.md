# 🦈 Black Shark Suplementos

E-commerce de suplementos com identidade visual dark premium, catálogo de produtos, carrinho de compras e cálculo de frete integrado.

## 🚀 Tecnologias

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)

- **Front-end:** React + TypeScript + Vite, Tailwind CSS e componentes shadcn/ui (Radix UI)
- **Back-end:** Node.js + Express (`server.js`), com integração à API do Melhor Envio para cálculo de frete

## 🧠 Funcionalidades

- Catálogo de produtos com imagens e tabelas nutricionais
- Carrinho de compras com contexto global (CartContext)
- Cálculo de frete via API do Melhor Envio
- Design responsivo com tema escuro premium
- Componentes acessíveis com Radix UI

## ⚙️ Como executar

```bash
# 1. Clone o repositório
git clone https://github.com/Fabiano0306/black-shark-suplementos.git
cd black-shark-suplementos

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com o seu token do Melhor Envio e o CEP de origem

# 4. Rode front-end + back-end juntos
npm run dev:full
```

> ⚠️ Nunca commite o arquivo `.env` com valores reais. Ele já está no `.gitignore`; use o `.env.example` como referência.

## 👨‍💻 Desenvolvedor

**Fabiano Costa** — Taubaté/SP, Brasil
[LinkedIn](https://www.linkedin.com/in/fabiano-costa-dev) · [GitHub](https://github.com/Fabiano0306)
