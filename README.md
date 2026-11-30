# santosdecartier
 
Site pessoal e portfólio de **Guilherme**, estudante de Ciência da Computação e dev em formação.
 
Lançado em 2026, o site nasceu como portfólio para o trabalho de "Introdução à Computação" e deve crescer para abrigar fotografias, pensamentos e anotações.
 
**Acesse:** https://santosdecartier.github.io/santosdecartier.com/
 
## Páginas
 
| Página | Caminho | Conteúdo |
| --- | --- | --- |
| Home | `index.html` | Apresentação, atalhos e widget do miniblog |
| Programação | `programacao/` | Projetos de desenvolvimento (inclui `psykos/`) |
| Currículo | `curriculo/` | Formação, experiência e habilidades |
| Fotografia | `fotografia/` | Fotografias |
| Gostos | `favoritos/` | Favoritos |
| Miniblog | `miniblog/` | Textos curtos e pensamentos |
| Licença e Créditos | `licenca/` | Licenças, créditos e materiais de terceiros |
 
## Tecnologias
 
Site estático feito só com **HTML, CSS e JavaScript puro**, sem frameworks nem etapa de build. Qualquer servidor de arquivos estáticos serve.
 
- Tema escuro por padrão (`assets/css/temas/`)
- Imagens com efeito dither e fundo em halftone
- Fontes locais (Poppins, DIN, Akkurat Mono e outras)
## Estrutura
 
```
.
├── index.html
├── curriculo/
├── favoritos/
├── fotografia/
├── licenca/
├── miniblog/
├── programacao/
└── assets/
    ├── css/      estilos, variáveis e temas
    ├── js/       scripts (menu, modal, preloader, tooltips...)
    ├── img/      imagens, favicons e versões dither
    ├── fontes/   fontes usadas pelo site
    └── data/     dados carregados pelo JS
```
 
Os caminhos nas páginas são relativos (`assets/...` na raiz e `../assets/...` nas subpastas), então o site funciona tanto na raiz de um domínio quanto em um subcaminho, como no GitHub Pages.
 
## Rodando localmente
 
Abrir o `index.html` direto no navegador (`file://`) pode bloquear imagens usadas como máscara e requisições do JS. Prefira um servidor local:
 
**VS Code:** instale a extensão **Live Server**, clique com o botão direito no `index.html` e escolha **Open with Live Server**.
 
**Python:**
 
```bash
python -m http.server 8000
```
 
Depois acesse `http://localhost:8000`.
 
## Visitando pelo navegador
 
O site é publicado no **GitHub Pages**:
 
1. Abra meu perfil no **Github**.
2. Abaixo da bio, estará um link que redireciona para meu linkedin e meu site portfólio.

## Licença
 
- **Código-fonte:** [Licença Pública Geral GNU](LICENSE).
- **Conteúdo autoral** (textos, fotografias e demais criações do autor): [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br), salvo indicação em contrário.
- **Materiais de terceiros** (imagens, capas, metadados e obras originais) permanecem sob os direitos de seus respectivos titulares.
Os detalhes estão na página [Licença e Créditos](licenca/index.html).
 
## Créditos
 
A estilização do site foi feita com base no site de **Mozart Mattar**, [mozartsempiano.com](https://mozartsempiano.com), com a autorização dele para usá-lo como referência e utilizar a parte estética.
 
## Projetos relacionados
 
- [Cofre Seguro](https://github.com/samuellcbraga/CofreSeguro-FP): gerenciador de senhas em Python com criptografia AES-256-GCM e hashing argon2id.
 
