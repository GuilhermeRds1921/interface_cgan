"""Fluxogramas em SVG, PDF e PNG 16:9 para a apresentação."""
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Polygon

OUT = Path(__file__).resolve().parents[1] / 'docs/figuras'
INK, GRAY, BLUE, GREEN, PURPLE = '#18283B', '#506277', '#2563A6', '#147D73', '#7651A8'
plt.rcParams.update({'font.family':'DejaVu Sans','svg.fonttype':'none','pdf.fonttype':42})


def canvas(title,subtitle):
    fig,ax=plt.subplots(figsize=(16,9))
    fig.subplots_adjust(0,0,1,1)
    ax.set(xlim=(0,16),ylim=(0,9));ax.axis('off')
    ax.text(.55,8.45,title,fontsize=26,weight='bold',color=INK)
    ax.text(.55,7.95,subtitle,fontsize=14,color=GRAY)
    return fig,ax


def box(ax,x,y,w,h,title,body,color=BLUE):
    ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle='round,pad=0.015,rounding_size=0.12',
                               facecolor='#F5F8FC',edgecolor=color,lw=1.5,zorder=3))
    ax.text(x+w/2,y+h-.35,title,ha='center',va='center',fontsize=16,weight='bold',color=color,zorder=4)
    ax.text(x+w/2,y+(h-.6)/2,body,ha='center',va='center',fontsize=13,color=INK,linespacing=1.5,zorder=4)


def arrow(ax,points,color=GRAY,dashed=False,label=None,pos=None):
    for a,b in zip(points[:-2],points[1:-1]):
        ax.plot([a[0],b[0]],[a[1],b[1]],color=color,lw=1.6,ls='--' if dashed else '-',zorder=1)
    ax.add_patch(FancyArrowPatch(points[-2],points[-1],arrowstyle='-|>',mutation_scale=16,
                                 color=color,lw=1.6,linestyle='--' if dashed else '-',zorder=2))
    if label:ax.text(*pos,label,ha='center',fontsize=12,color=color,bbox=dict(facecolor='white',edgecolor='none',pad=2),zorder=5)


def save(fig,name):
    OUT.mkdir(parents=True,exist_ok=True)
    for ext in ['svg','pdf','png']:fig.savefig(OUT/f'{name}.{ext}',dpi=200,facecolor='white')
    plt.close(fig)


def geral():
    fig,ax=canvas('Do conjunto de dados ao laboratório interativo',
                  'GAN condicional • Fashion-MNIST • registro da evolução do aprendizado')
    ax.text(.55,7.35,'01  PREPARAR E TREINAR  |  Notebooks 01 e 02 / fila de experimentos',fontsize=13,weight='bold',color=BLUE)
    items=[('Dados','Fashion-MNIST\n28 × 28 pixels\n10 categorias'),
           ('Preparação','Treino: 50 mil\nValidação: 10 mil\nTeste: 10 mil'),
           ('Experimento','Nome e semente\nLote e taxa\nNúmero de épocas'),
           ('Treinar cGAN','G: ruído + classe\nD: imagem + classe\nAtualização alternada'),
           ('Salvar evolução','Pesos e painéis\nRuído e classe fixos\nPerdas e duração')]
    for i,(t,b) in enumerate(items):
        x=.55+i*3.05
        box(ax,x,5.25,2.7,1.8,t,b)
        if i<4:arrow(ax,[(x+2.7,6.15),(x+3.05,6.15)],BLUE)
    ax.text(.55,4.85,'Validação e teste ficam reservados. O treino utiliza imagens normalizadas e seus rótulos.',fontsize=12,color=GRAY)
    ax.text(.55,4.55,'02  EXPLORAR E COMUNICAR  |  Resultados salvos em cada execução',fontsize=13,weight='bold',color=GREEN)
    panels=[(.55,'Analisar a evolução','Notebook 03 e interface\nComparar épocas e categorias\nConsultar perdas e duração',GREEN),
            (5.65,'Gerar na interface','React + API Flask / PyTorch\nEscolher modelo, época e classe\nDefinir semente e baixar PNG',GREEN),
            (10.75,'Material educativo','Autores redigem a apostila\ne os relatórios em LaTeX\nInterface oferece leitura e busca',PURPLE)]
    for x,t,b,c in panels:box(ax,x,1.45,4.7,1.95,t,b,c)
    ax.plot([14.1,14.1,2.9],[5.25,4.35,4.35],color=GRAY,lw=1.6,zorder=1)
    for x in [2.9,8.0]:arrow(ax,[(x,4.35),(x,3.4)],GREEN)
    arrow(ax,[(13.1,4.35),(13.1,3.4)],PURPLE,dashed=True)
    ax.text(13.1,4.48,'evidências para a escrita',ha='center',fontsize=11,color=PURPLE)
    ax.text(.55,.83,'Treinamento prévio → modelos reutilizáveis. A interface carrega os pesos e executa inferência.',fontsize=14,weight='bold',color=INK)
    ax.text(.55,.35,'A comparação entre épocas mantém classe e ruído fixos. Perdas não são porcentagens de acerto.',fontsize=12,color=GRAY)
    save(fig,'fluxograma_projeto')


def treino():
    fig,ax=canvas('Como a cGAN aprende e salva sua evolução',
                  'Notebook 02 • G: gerador • D: discriminador • atualização alternada por lote')
    box(ax,.55,5.45,3.2,1.65,'Iniciar ou retomar','Configuração da execução\nRedes novas ou ultimo.pt')
    box(ax,4.35,5.45,3.2,1.65,'Preparar o lote','Imagens reais + classes\nRuído z + mesmas classes')
    box(ax,8.15,5.45,3.2,1.65,'Gerar imagens','G recebe ruído e classe\nProduz imagens 28 × 28')
    box(ax,11.95,5.45,3.5,1.65,'Atualizar D','Avaliar reais e geradas\nClasse acompanha a imagem')
    for start,end in [(3.75,4.35),(7.55,8.15),(11.35,11.95)]:arrow(ax,[(start,6.27),(end,6.27)],BLUE)
    box(ax,11.95,2.6,3.5,1.65,'Atualizar G','Usar o sinal de D\nParâmetros de D congelados',GREEN)
    arrow(ax,[(13.7,5.45),(13.7,4.25)],GREEN)
    ax.add_patch(Polygon([(9.75,4.25),(11.2,3.43),(9.75,2.6),(8.3,3.43)],facecolor='#F1ECF8',edgecolor=PURPLE,lw=1.5,zorder=3))
    ax.text(9.75,3.43,'Fim da\népoca?',ha='center',va='center',fontsize=16,weight='bold',color=PURPLE,zorder=4)
    arrow(ax,[(11.95,3.43),(11.2,3.43)])
    arrow(ax,[(9.75,4.25),(9.75,4.8),(5.95,4.8),(5.95,5.45)],PURPLE,label='Não: próximo lote',pos=(7.1,4.85))
    box(ax,4.35,2.6,3.2,1.65,'Salvar a época','Pesos + amostras fixas\nPainel + perdas + duração',GREEN)
    arrow(ax,[(8.3,3.43),(7.55,3.43)],GREEN,label='Sim',pos=(7.93,3.65))
    box(ax,.55,2.6,3.2,1.65,'Resultados','Gráficos e comparação\nModelos para a interface',GREEN)
    arrow(ax,[(4.35,3.43),(3.75,3.43)],GREEN)
    arrow(ax,[(5.95,2.6),(5.95,1.7),(15.7,1.7),(15.7,7.55),(5.95,7.55),(5.95,7.1)],BLUE,
          label='Se restarem épocas, repetir o ciclo',pos=(10,1.8))
    ax.text(.55,.9,'Retomada: ultimo.pt preserva redes, otimizadores, histórico e estados aleatórios.',fontsize=14,weight='bold',color=INK)
    ax.text(.55,.4,'Painel inicial na época 0. A cada época concluída, as mesmas entradas revelam a evolução visual.',fontsize=12,color=GRAY)
    save(fig,'fluxograma_treinamento')


if __name__=='__main__':
    geral();treino()
    print(f'Diagramas exportados em {OUT}')
