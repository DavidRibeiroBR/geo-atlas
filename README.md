<!-- Hero Banner -->
<div align="center">
  <img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:00685f,100:0284c7&height=175&section=header&text=Geo%20Atlas&fontSize=46&fontColor=f8fafc&fontAlignY=35&desc=Mapa%20Interativo%20do%20Brasil%20%E2%80%A2%20Offline-First%20em%20HTML5%20%2F%20JS&descAlignY=58&descSize=16&animation=fadeIn" alt="Geo Atlas Banner"/>

  <p>
    <a href="https://davidribeirobr.github.io/geo-atlas/">
      <img src="https://img.shields.io/badge/🌐_ABRIR_MAPA_ONLINE-Geo_Atlas_Interativo_(GitHub_Pages)-00685f?style=for-the-badge" alt="Abrir Geo Atlas Online" height="40"/>
    </a>
  </p>

  <p>
    <a href="https://github.com/DavidRibeiroBR/geo-atlas/releases/latest"><img src="https://img.shields.io/github/v/release/DavidRibeiroBR/geo-atlas?style=for-the-badge&color=0284c7&label=Download_Release" alt="GitHub Release"/></a>
    <img src="https://img.shields.io/badge/HTML5_%2F_JS-Zero_Depend%C3%AAncias-1e293b?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5 / JS"/>
    <img src="https://img.shields.io/badge/Node.js-20%2B_(Build)-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 20+"/>
  </p>

  <p>
    <a href="#-recursos-principais">Recursos</a> •
    <a href="#-como-usar-e-instalar">Como Usar</a> •
    <a href="#-arquitetura">Arquitetura</a> •
    <a href="#-como-importar-sua-planilha-csv--geojson">Importar Planilha</a> •
    <a href="#-estrutura-do-repositório">Estrutura</a> •
    <a href="#-atalhos-e-manutenção">Atalhos & Manutenção</a>
  </p>
</div>

> [!TIP]
> **Use direto no navegador!** Acesse a **[Página Interativa do Geo Atlas](https://davidribeirobr.github.io/geo-atlas/)** no GitHub Pages — não precisa instalar nada nem depender de API externa, pois todos os dados geográficos já estão compilados dentro do HTML.

> [!IMPORTANT]
> **Para baixar e usar offline no seu PC, baixe `geo-atlas.html` ou `geo-atlas-v1.0.0.zip` em [Releases](https://github.com/DavidRibeiroBR/geo-atlas/releases/latest).** Se quiser apenas abrir, dê dois cliques no arquivo HTML no Chrome ou Edge.

---

## ✨ Recursos Principais

Atlas geográfico interativo do Brasil construído em **HTML5, CSS3 e JavaScript puro** (Canvas + SVG), com todos os dados oficiais embarcados em um único arquivo (~7 MB).

- **Offline-first real:** funciona sem internet, sem servidor e sem chamadas a APIs externas em tempo de execução.
- **Camadas oficiais integradas:**
  - **Estados, Capitais e Municípios** (IBGE + Censo 2022)
  - **Rios** (ANA — BHO 2013)
  - **Rodovias Federais / BRs** (DNIT — SNV 202607A)
- **Busca instantânea:** encontre estados, capitais, municípios, rios ou rodovias (acentos e maiúsculas opcionais).
- **Desenho e medição:** marque pontos, linhas, áreas e textos sobre o mapa, com régua geodésica em linha direta.
- **Estilos e filtros:** personalize cores, transparência, rótulos, ordem das camadas e filtre municípios por região, UF, BR ou faixa populacional.
- **Exportação completa:** exporte em **PNG** (com legenda e créditos), **SVG** vetorial ou **JSON** de projeto para continuar editando depois.

<div align="center">
  <img src="docs/provas/uso-1f07aa42.png" alt="Preview do Geo Atlas" width="88%"/>
  <br/>
  <sub><i>Interface do Geo Atlas com busca, filtros demográficos, camadas e ferramentas de desenho.</i></sub>
</div>

---

## 🚀 Como Usar e Instalar

### Opção 1 — Abrir Online (GitHub Pages)
Acesse diretamente pelo navegador sem baixar nada:
👉 **[https://davidribeirobr.github.io/geo-atlas/](https://davidribeirobr.github.io/geo-atlas/)**

### Opção 2 — Usar Offline (Download Pronto)
1. Baixe `geo-atlas.html` (arquivo único) ou `geo-atlas-v1.0.0.zip` (com guia e planilhas de exemplo) na página de **[Releases](https://github.com/DavidRibeiroBR/geo-atlas/releases/latest)**.
2. Dê dois cliques no arquivo HTML para abrir no **Chrome** ou **Edge**.

> [!NOTE]
> Os mapas salvos ficam no armazenamento local (`localStorage`) do navegador. Antes de mover/renomear o HTML ou limpar os dados do navegador, exporte seu projeto via **Abrir → Importar/Exportar projeto JSON**.

### Opção 3 — Clonar e Compilar Localmente
Requer **Node.js 20+** (testado no Node 26):

```bash
git clone https://github.com/DavidRibeiroBR/geo-atlas.git
cd geo-atlas
npm run build
```

O arquivo standalone compilado será gerado em `dist/index.html`.

---

## 🧠 Arquitetura

```mermaid
flowchart LR
  A["Fontes Oficiais<br/>(IBGE • ANA • DNIT)"] -->|"scripts/dados.mjs"| B["dados/atlas.json<br/>(Base Normalizada)"]
  C["Interface & Motor<br/>(src/app.js • mapa.js • editor.js)"] --> D["scripts/build.mjs"]
  B --> D
  D --> E["dist/index.html & index.html<br/>(HTML Único Offline-First)"]
```

---

## 📊 Como Importar Sua Planilha (CSV / GeoJSON)

Escolha **Importar dados** no painel, selecione o arquivo e clique em **Importar**. A pasta [`exemplos/`](exemplos/) traz arquivos prontos para testar:

| O que deseja mostrar | Colunas do CSV (UTF-8) | Exemplo de linha |
|---|---|---|
| Pontos no mapa | `nome,latitude,longitude` | `Mirante,-15.775,-47.866` |
| Estados por valor | `uf,valor` | `SP,42` |
| Municípios por valor | `codigo_ibge,valor` | `3550308,23` |

- Também aceita **GeoJSON** (com longitude antes da latitude e propriedade opcional `nota`).
- Suporta até **6.000 itens** e **100.000 coordenadas** (limite de 8 MB para CSV/GeoJSON e 16 MB para projeto JSON).

---

## 📁 Estrutura do Repositório

| Pasta / Arquivo | Finalidade |
|---|---|
| `index.html` | Versão standalone pronta servida no GitHub Pages |
| `dist/index.html` | Saída compilada pelo script de build |
| `src/` | Código-fonte da aplicação (`app.js`, `base.js`, `mapa/`, `personalizacao/`, `estilos/`) |
| `dados/` | `atlas.json` processado, `manifesto.json` e relatório de auditoria (`relatorio.md`) |
| `scripts/` | Pipeline Node.js (`build.mjs`, `dados.mjs`, `baixar.mjs`, `manifesto.mjs`, testes) |
| `exemplos/` | Planilhas CSV (`estados.csv`, `municipios.csv`, `pontos.csv`) e `roteiro.geojson` |
| `docs/` | Arquitetura, auditoria, integração de novas camadas e evidências visuais |
| `testes/` | Bateria de testes automatizados |
| `LEIA-ME.md` | Manual completo de uso e manutenção |
| `package.json` | Scripts `build`, `build:dados`, `download` e `manifest` |

---

## ⌨️ Atalhos e Manutenção

<details>
<summary><strong>⌨️ Atalhos de Teclado no Mapa</strong></summary>

| Tecla | Ação |
|---|---|
| `/` | Ir direto para o campo de busca |
| `Tab` / `Shift+Tab` | Navegar pelos controles |
| `Setas` | Deslocar a câmera (`Shift` reduz o passo) |
| `+` / `-` | Ajustar o zoom |
| `Home` | Retornar à visão completa do Brasil |
| `Enter` / `Espaço` | Marcar a posição central (com ferramenta ativa) |
| `Esc` | Cancelar ferramenta ou fechar painel |
| `Ctrl+Z` / `Ctrl+Y` | Desfazer / Refazer edição |

</details>

<details>
<summary><strong>🔧 Atualização de Dados Oficiais e Limitações</strong></summary>

### Atualizar dados locais
- `npm run build` (`node scripts/build.mjs`): recompila o HTML a partir de `dados/atlas.json`.
- `npm run download` (`node scripts/baixar.mjs`): baixa fontes ausentes no cache.
- `npm run build:dados` (`node scripts/dados.mjs`): reprocessa `dados/atlas.json`.
- Consulte [`LEIA-ME.md`](LEIA-ME.md) e [`docs/integracao.md`](docs/integracao.md) para adicionar novas camadas permanentes.

### Limitações conhecidas das fontes
- Os limites do IBGE são simplificados (52 sedes fora do desenho estadual estão documentadas em `dados/relatorio.md`).
- Rios seguem a base histórica **BHO 2013** da ANA (podendo incluir trechos fora do Brasil em rios transfronteiriços).
- Rodovias seguem o **SNV 202607A** do DNIT (linhas tracejadas indicam trechos planejados ou travessias).

</details>

<!-- Footer Banner -->
<div align="center">
  <img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,50:00685f,100:0284c7&height=95&section=footer" alt="Geo Atlas Footer"/>
</div>
