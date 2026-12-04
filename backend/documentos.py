"""Leitura navegável de Markdown e LaTeX, sem executar comandos dos documentos."""
from pathlib import Path
from html import escape, unescape
from urllib.parse import quote
import re
import unicodedata
import bleach
import mistune
from pylatexenc.latex2text import LatexNodes2Text


def catalogo(raiz):
    raiz = Path(raiz)
    candidatos = [raiz/'README.md', raiz/'lab.md', raiz/'notebooks/README.md']
    for pasta in (raiz/'docs', raiz/'conteudo'):
        candidatos += sorted(pasta.glob('*.md')) + sorted(pasta.glob('*.tex'))
    return {p.relative_to(raiz).as_posix(): p for p in candidatos if p.is_file()}


def slug(texto):
    texto = unicodedata.normalize('NFKD',texto).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',texto).strip('-') or 'secao'


def tex_html(fonte):
    conversor = LatexNodes2Text()
    # Descartar o preâmbulo e as instruções de diagramação do documento oficial.
    fonte = fonte.split(r'\begin{document}',1)[-1]
    fonte = re.sub(r'\\begin\{titlepage\}.*?\\end\{titlepage\}', '', fonte, flags=re.S)
    fonte = re.sub(r'\\(?:tableofcontents|clearpage|maketitle|end\{document\})','',fonte)
    partes = re.split(r'(\\(?:subsubsection|subsection|section)\*?\{[^{}]+\})',fonte)
    saida = []
    for parte in partes:
        titulo = re.fullmatch(r'\\(subsubsection|subsection|section)\*?\{([^{}]+)\}',parte)
        if titulo:
            nivel = {'section':2,'subsection':3,'subsubsection':4}[titulo[1]]
            saida.append(f'<h{nivel}>{escape(conversor.latex_to_text(titulo[2]))}</h{nivel}>')
            continue
        # Preservar exemplos de comandos e as figuras da macro usada na apostila.
        blocos = re.split(r'(\\begin\{verbatim\}.*?\\end\{verbatim\}|\\figura\{[^{}]+\}\{[^{}]+\}\{[^{}]+\})',parte,flags=re.S)
        for bloco in blocos:
            figura = re.fullmatch(r'\\figura\{([^{}]+)\}\{[^{}]+\}\{([^{}]+)\}',bloco)
            if figura:
                saida.append(f'<figure><img src="/api/doc-image?path={quote("artefatos/"+figura[1])}" alt="{escape(figura[2])}"><figcaption>{escape(figura[2])}</figcaption></figure>')
            elif bloco.startswith(r'\begin{verbatim}'):
                saida.append('<pre><code>'+escape(bloco.replace(r'\begin{verbatim}','').replace(r'\end{verbatim}','').strip())+'</code></pre>')
            else:
                texto = conversor.latex_to_text(bloco).strip()
                for paragrafo in re.split(r'\n\s*\n',texto):
                    if paragrafo.strip():
                        saida.append('<p>'+escape(paragrafo.strip()).replace('\n','<br>')+'</p>')
    return '\n'.join(saida)


def renderizar(caminho, raiz):
    fonte = caminho.read_text(encoding='utf-8')
    html = tex_html(fonte) if caminho.suffix == '.tex' else mistune.create_markdown(escape=True, plugins=['table'])(fonte)
    secoes, usados = [], {}
    def titulo(m):
        texto = unescape(re.sub('<[^>]+>','',m[2]))
        base = slug(texto); usados[base] = usados.get(base,0)+1
        identificador = base if usados[base]==1 else f'{base}-{usados[base]}'
        secoes.append(dict(id=identificador,titulo=texto,nivel=int(m[1])))
        return f'<h{m[1]} id="{identificador}">{m[2]}</h{m[1]}>'
    html = re.sub(r'<h([1-6])>(.*?)</h\1>',titulo,html,flags=re.S)
    # Resolver links entre documentos locais e links explícitos para módulos do laboratório.
    documentos = catalogo(raiz)
    def link(m):
        destino = unescape(m[1])
        if destino.startswith(('http:', 'https:', '#', '/?page=', 'mailto:')):
            return m[0]
        candidato = (caminho.parent / destino.split('#')[0]).resolve()
        for identificador, path in documentos.items():
            if path.resolve() == candidato:
                ancora = '#'+destino.split('#',1)[1] if '#' in destino else ''
                return f'href="/?page=apostila&amp;doc={quote(identificador)}{ancora}"'
        return m[0]
    html = re.sub(r'href="([^"]+)"',link,html)
    html = bleach.clean(html,tags=['p','br','h1','h2','h3','h4','h5','h6','a','strong','em','code','pre','ul','ol','li','blockquote','table','thead','tbody','tr','th','td','hr','img','figure','figcaption'],
                        attributes={'*':['id'],'a':['href','title'],'img':['src','alt']},strip=True)
    return dict(html=html,secoes=secoes,formato=caminho.suffix[1:],fonte=fonte,
                nota='Leitura HTML do conteúdo LaTeX. A diagramação de impressão e comandos personalizados podem diferir; consulte o fonte para a versão integral.' if caminho.suffix=='.tex' else None)


def pesquisar(raiz, consulta):
    consulta = consulta.strip().casefold()
    if len(consulta)<2:
        return []
    resultados=[]
    for id,path in catalogo(raiz).items():
        doc=renderizar(path,raiz)
        texto=unescape(re.sub('<[^>]+>',' ',doc['html']))
        pos=texto.casefold().find(consulta)
        if pos>=0:
            secao=next((s['id'] for s in doc['secoes'] if consulta in s['titulo'].casefold()),'')
            resultados.append(dict(id=id,trecho=texto[max(0,pos-70):pos+180],ancora=secao))
    return resultados
