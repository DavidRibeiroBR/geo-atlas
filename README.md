<div align="center">

# 🗺️ Geo Atlas · Mapa Interativo do Brasil

**Atlas geográfico interativo do Brasil em HTML5/CSS3/JS puro, offline-first e sem dependências externas.**

[![GitHub Pages](https://img.shields.io/badge/Abrir%20Online-GitHub%20Pages-0284c7?style=for-the-badge&logo=github)](https://davidribeirobr.github.io/geo-atlas/)
[![Release](https://img.shields.io/github/v/release/DavidRibeiroBR/geo-atlas?style=for-the-badge&color=10b981&label=Release)](https://github.com/DavidRibeiroBR/geo-atlas/releases/latest)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

<br/>

<img src="docs/provas/uso-1f07aa42.png" alt="Preview do Geo Atlas" width="88%"/>

</div>

---

## ✨ Recursos Principais

- **Offline-first em arquivo único (`index.html`)**: todos os dados geográficos, estilos e scripts ficam compilados em um único HTML (~7 MB) — funciona direto no Chrome ou Edge sem internet e sem servidor.
- **Camadas oficiais integradas**:
  - **Estados, Capitais e Municípios** (IBGE + Censo 2022)
  - **Rios** (ANA — BHO 2013)
  - **Rodovias Federais (BRs)** (DNIT — SNV 202607A)
- **Busca instantânea**: pesquise por estado, capital, município, rio ou rodovia (acentos e maiúsculas opcionais).
- **Ferramentas de desenho e medição**: marque pontos, linhas, áreas e textos sobre o mapa, com régua geodésica em linha direta.
- **Importação de dados**: importe planilhas **CSV** (pontos por lat/lon, estados por UF ou municípios por código IBGE) e **GeoJSON**.
- **Exportação completa**: exporte em **PNG** (com legenda e créditos), **SVG** vetorial ou **JSON** de projeto para continuar editando depois.

---

## 🚀 Como Usar / Instalar

### Opção 1 — Abrir direto no navegador (GitHub Pages)
Acesse a versão hospedada no GitHub Pages:
👉 **https://davidribeirobr.github.io/geo-atlas/**

### Opção 2 — Download pronto para uso (Release)
1. Baixe o arquivo `geo-atlas.html` (ou `geo-atlas-v1.0.0.zip`) na página de **[Releases](https://github.com/DavidRibeiroBR/geo-atlas/releases/latest)**.
2. Dê dois cliques em `index.html` / `geo-atlas.html` para abrir no Chrome ou Edge.

### Opção 3 — Clonar e compilar localmente
Requer **Node.js 20+** (testado no Node 26):

```bash
git clone https://github.com/DavidRibeiroBR/geo-atlas.git
cd geo-atlas
npm run build
```

O arquivo compilado será gerado em `dist/index.html`.

---

## 📁 Estrutura do Repositório

```text
geo-atlas/
├── index.html          # Versão standalone pronta (GitHub Pages)
├── dist/index.html     # Saída compilada pelo build
├── src/                # Código-fonte da aplicação (JS, CSS e layout HTML)
│   ├── app.js
│   ├── base.js
│   ├── estilos/
│   ├── mapa/
│   └── personalizacao/
├── dados/              # Atlas JSON processado, manifesto e relatório de dados
├── scripts/            # Scripts Node.js (build, download, dados, testes)
├── exemplos/           # Planilhas CSV e GeoJSON de exemplo para importação
├── docs/               # Arquitetura, auditoria, integração e evidências visuais
├── testes/             # Bateria de testes automatizados
├── LEIA-ME.md          # Guia detalhado de uso e manutenção
└── package.json        # Scripts e metadados do projeto
```

---

## 📊 Como Importar Sua Planilha (CSV / GeoJSON)

A pasta [`exemplos/`](exemplos/) contém modelos prontos para testar:

| Tipo de Dado | Colunas do CSV | Exemplo |
|---|---|---|
| Pontos no mapa | `nome,latitude,longitude` | `Mirante,-15.775,-47.866` |
| Estados por valor | `uf,valor` | `SP,42` |
| Municípios por valor | `codigo_ibge,valor` | `3550308,23` |

Para instruções avançadas, atalhos de teclado e atualização de fontes, consulte o [`LEIA-ME.md`](LEIA-ME.md).
