"""
Gerador do documento de negócio do EcoDrop (DOCX).

Saída: docs/EcoDrop_Documento_de_Negocio.docx
Foco: linguagem não técnica para administração, marketing e parceiros.
"""

from datetime import date
from pathlib import Path

from docx import Document
from docx.shared import Pt, Cm, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml.ns import qn
from docx.oxml import OxmlElement


# Paleta de cores baseada no produto (verde EcoDrop)
PRIMARY = RGBColor(0x16, 0xA3, 0x4A)   # green-600
DARK    = RGBColor(0x0F, 0x17, 0x2A)   # slate-900
MUTED   = RGBColor(0x52, 0x52, 0x52)
LIGHT_BG = "F0FDF4"                     # green-50 (HEX sem #)
ACCENT_BG = "DCFCE7"                    # green-100
WHITE   = RGBColor(0xFF, 0xFF, 0xFF)
BORDER_GRAY = "D1D5DB"


# ------------------- Helpers de formatação -------------------

def set_cell_bg(cell, hex_color: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hex_color)
    tc_pr.append(shd)


def set_cell_borders(cell, color=BORDER_GRAY, sz=4):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_borders = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        b = OxmlElement(f"w:{edge}")
        b.set(qn("w:val"), "single")
        b.set(qn("w:sz"), str(sz))
        b.set(qn("w:color"), color)
        tc_borders.append(b)
    tc_pr.append(tc_borders)


def add_heading(doc, text, level=1, color=PRIMARY):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(18 if level == 1 else 12)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(text)
    run.bold = True
    if level == 1:
        run.font.size = Pt(22)
    elif level == 2:
        run.font.size = Pt(16)
    else:
        run.font.size = Pt(13)
    run.font.color.rgb = color
    run.font.name = "Calibri"
    return p


def add_para(doc, text, bold=False, size=11, color=DARK, italic=False, align=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
    if align is not None:
        p.alignment = align
    run = p.add_run(text)
    run.bold = bold
    run.italic = italic
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.name = "Calibri"
    return p


def add_bullet(doc, text, bold_first=None):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    if bold_first:
        run = p.add_run(bold_first)
        run.bold = True
        run.font.size = Pt(11)
        run.font.color.rgb = DARK
        run.font.name = "Calibri"
        rest = p.add_run(text)
        rest.font.size = Pt(11)
        rest.font.color.rgb = DARK
        rest.font.name = "Calibri"
    else:
        run = p.add_run(text)
        run.font.size = Pt(11)
        run.font.color.rgb = DARK
        run.font.name = "Calibri"
    return p


def add_highlight_box(doc, title, body, bg_hex=LIGHT_BG):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_bg(cell, bg_hex)
    set_cell_borders(cell, color=BORDER_GRAY, sz=6)

    # Title
    p1 = cell.paragraphs[0]
    p1.paragraph_format.space_after = Pt(4)
    r1 = p1.add_run(title)
    r1.bold = True
    r1.font.size = Pt(12)
    r1.font.color.rgb = PRIMARY
    r1.font.name = "Calibri"

    # Body
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(2)
    r2 = p2.add_run(body)
    r2.font.size = Pt(11)
    r2.font.color.rgb = DARK
    r2.font.name = "Calibri"
    doc.add_paragraph()  # spacer


def add_stat_strip(doc, items):
    """items = [(numero, descricao), ...] — gera faixa com estatísticas em destaque."""
    tbl = doc.add_table(rows=1, cols=len(items))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, (num, desc) in enumerate(items):
        c = tbl.cell(0, i)
        set_cell_bg(c, ACCENT_BG)
        set_cell_borders(c, color="A7F3D0", sz=4)
        p_num = c.paragraphs[0]
        p_num.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p_num.add_run(num)
        r.bold = True
        r.font.size = Pt(20)
        r.font.color.rgb = PRIMARY
        r.font.name = "Calibri"

        p_desc = c.add_paragraph()
        p_desc.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r2 = p_desc.add_run(desc)
        r2.font.size = Pt(9)
        r2.font.color.rgb = DARK
        r2.font.name = "Calibri"
    doc.add_paragraph()


def add_table(doc, headers, rows, col_widths=None):
    tbl = doc.add_table(rows=1 + len(rows), cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    # header
    for i, h in enumerate(headers):
        c = tbl.cell(0, i)
        set_cell_bg(c, "16A34A")
        set_cell_borders(c, color="16A34A", sz=8)
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        r = p.add_run(h)
        r.bold = True
        r.font.color.rgb = WHITE
        r.font.size = Pt(10)
        r.font.name = "Calibri"
    # rows
    for ri, row in enumerate(rows, start=1):
        for ci, val in enumerate(row):
            c = tbl.cell(ri, ci)
            set_cell_borders(c, color=BORDER_GRAY, sz=4)
            if ri % 2 == 0:
                set_cell_bg(c, "F9FAFB")
            p = c.paragraphs[0]
            r = p.add_run(str(val))
            r.font.size = Pt(10)
            r.font.color.rgb = DARK
            r.font.name = "Calibri"
    if col_widths:
        for i, w in enumerate(col_widths):
            for cell in tbl.columns[i].cells:
                cell.width = w
    doc.add_paragraph()


def add_pagebreak(doc):
    doc.add_page_break()


def set_margins(doc, top=2, bottom=2, left=2, right=2):
    for section in doc.sections:
        section.top_margin = Cm(top)
        section.bottom_margin = Cm(bottom)
        section.left_margin = Cm(left)
        section.right_margin = Cm(right)


# ------------------- Documento -------------------

def build():
    doc = Document()
    set_margins(doc)

    # Estilo base
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)

    # ============ CAPA ============
    for _ in range(4):
        doc.add_paragraph()

    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_r = title_p.add_run("EcoDrop")
    title_r.bold = True
    title_r.font.size = Pt(56)
    title_r.font.color.rgb = PRIMARY
    title_r.font.name = "Calibri"

    sub_p = doc.add_paragraph()
    sub_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub_r = sub_p.add_run("Descarte certo, recompensa garantida.")
    sub_r.italic = True
    sub_r.font.size = Pt(16)
    sub_r.font.color.rgb = MUTED

    for _ in range(2):
        doc.add_paragraph()

    tag_p = doc.add_paragraph()
    tag_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    tag_r = tag_p.add_run("Documento Funcional de Negócio")
    tag_r.bold = True
    tag_r.font.size = Pt(18)
    tag_r.font.color.rgb = DARK

    purpose_p = doc.add_paragraph()
    purpose_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    purpose_r = purpose_p.add_run(
        "Para áreas de administração, marketing, parceiros e tomadores de decisão"
    )
    purpose_r.font.size = Pt(12)
    purpose_r.font.color.rgb = MUTED
    purpose_r.italic = True

    for _ in range(6):
        doc.add_paragraph()

    meta_p = doc.add_paragraph()
    meta_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    meta_r = meta_p.add_run(
        f"Cariacica/ES • Versão 1.0 • {date.today().strftime('%B/%Y').title()}"
    )
    meta_r.font.size = Pt(11)
    meta_r.font.color.rgb = MUTED

    add_pagebreak(doc)

    # ============ SUMÁRIO EXECUTIVO ============
    add_heading(doc, "Sumário Executivo", level=1)

    add_para(
        doc,
        "O EcoDrop é uma plataforma digital que transforma o descarte responsável de "
        "medicamentos vencidos e embalagens de produtos agrícolas em uma experiência "
        "simples, recompensadora e mensurável para o cidadão. Por meio de um aplicativo "
        "web (que funciona como app no celular), o morador encontra um ponto de coleta "
        "parceiro próximo, faz o descarte e escaneia um QR Code emitido pelo parceiro — "
        "recebendo pontos automaticamente. Esses pontos podem ser trocados por "
        "descontos em farmácias, cooperativas, mudas nativas e brindes ecológicos.",
    )

    add_para(
        doc,
        "Em uma frase: o EcoDrop é o programa de fidelidade do descarte certo. Ele "
        "resolve um problema ambiental crítico (medicamentos no lixo comum contaminam "
        "água e solo) usando a mesma lógica que faz pessoas guardarem cupons de "
        "supermercado — só que aqui o prêmio é ambiental, social e econômico ao "
        "mesmo tempo.",
        italic=True,
    )

    add_heading(doc, "Os pilares em 4 linhas", level=3)
    add_bullet(doc, "Cidadão ganha desconto real ao fazer o que já deveria ser hábito.",
               bold_first="Vantagem para o associado — ")
    add_bullet(doc, "Associação/Prefeitura ganha rastreabilidade, dados e cumprimento de metas legais.",
               bold_first="Vantagem para a associação — ")
    add_bullet(doc, "Farmácias e cooperativas ganham frequência de visitas e branding ambiental.",
               bold_first="Vantagem para o parceiro — ")
    add_bullet(doc, "Cariacica ganha um diferencial municipal pioneiro no ES.",
               bold_first="Vantagem para a cidade — ")

    add_pagebreak(doc)

    # ============ 1. CONTEXTO E PROBLEMA ============
    add_heading(doc, "1. Contexto e Problema", level=1)

    add_heading(doc, "1.1. O que está acontecendo hoje", level=2)
    add_para(
        doc,
        "A maior parte das famílias brasileiras tem em casa uma “caixinha de remédios” "
        "que mistura medicamentos em uso, sobras de tratamentos e produtos vencidos. "
        "Quando esses remédios vencem, o caminho mais comum é a lixeira da cozinha "
        "ou a privada. No campo, situação parecida: embalagens vazias de defensivos "
        "agrícolas que deveriam passar por tríplice lavagem e devolução acabam "
        "queimadas ou enterradas na propriedade.",
    )
    add_para(
        doc,
        "Esses descartes parecem inofensivos individualmente, mas somados produzem "
        "um problema ambiental e de saúde pública grave — e silencioso, porque o "
        "impacto aparece anos depois, em forma de água contaminada, peixes mortos "
        "e resistência a antibióticos.",
    )

    add_heading(doc, "1.2. Os números do problema (Brasil)", level=2)

    add_stat_strip(
        doc,
        [
            ("14 mil t", "de medicamentos vencidos por ano no Brasil"),
            ("1 kg", "de remédio contamina até 450 mil litros de água"),
            ("90 milhões", "de brasileiros vivem fora da rede oficial de logística reversa"),
            ("25–30%", "do que está em armários domésticos é desperdiçado"),
        ],
    )

    add_para(
        doc,
        "Apesar de o Brasil ter avançado muito a partir de 2020 — quando o Decreto "
        "10.388 tornou obrigatória a logística reversa de medicamentos em farmácias —, "
        "a cobertura ainda é desigual. A regra original previu obrigação apenas para "
        "cidades com 100 mil habitantes ou mais, deixando de fora mais de 5 mil "
        "municípios e cerca de 90 milhões de brasileiros. Mesmo nas cidades cobertas, "
        "muitos consumidores simplesmente não sabem que aquela farmácia da esquina "
        "tem um coletor.",
    )

    add_highlight_box(
        doc,
        "O ponto cego que o EcoDrop ataca:",
        "A infraestrutura de coleta existe (farmácias, EcoPontos, cooperativas), mas "
        "o cidadão não conhece, não confia e não tem motivo para usar. O EcoDrop "
        "fecha esse buraco: torna visível, simples e recompensador.",
    )

    add_heading(doc, "1.3. O que isso significa para Cariacica e região", level=2)
    add_para(
        doc,
        "Cariacica tem aproximadamente 357 mil habitantes (IBGE) e é uma das cidades "
        "mais densas do Espírito Santo. A coleta de resíduos domiciliares cobre "
        "cerca de 96% da população — porém, resíduos perigosos como medicamentos "
        "vencidos e embalagens agrícolas exigem fluxo separado, que hoje depende da "
        "iniciativa do cidadão. Sem incentivo e sem educação ambiental ativa, esse "
        "fluxo separado simplesmente não acontece em escala."
    )
    add_para(
        doc,
        "Em paralelo, Cariacica tem perfil misto urbano-rural, com bairros próximos "
        "a áreas de produção agrícola (Rod. José Sette, Porto de Santana, Nova Rosa "
        "da Penha). Isso significa que o município concentra os dois problemas que "
        "o EcoDrop endereça: descarte farmacêutico urbano e descarte de embalagens "
        "agrícolas em zona periurbana. Atacar os dois com a mesma ferramenta é "
        "um diferencial regional importante.",
    )

    add_heading(doc, "1.4. O cenário regulatório", level=2)
    add_para(
        doc,
        "O EcoDrop não cria uma obrigação nova — ele ajuda a cumprir obrigações que "
        "já existem na legislação brasileira:",
    )
    add_bullet(doc, "Política Nacional de Resíduos Sólidos. Estabelece o princípio da "
               "logística reversa: produtos perigosos têm que voltar ao fabricante.",
               bold_first="Lei 12.305/2010 — ")
    add_bullet(doc, "Define a logística reversa específica de medicamentos vencidos de "
               "uso humano e suas embalagens.",
               bold_first="Decreto 10.388/2020 — ")
    add_bullet(doc, "Boas práticas de gerenciamento de resíduos de serviços de saúde — "
               "norma que orienta farmácias e UBSs sobre como armazenar e destinar.",
               bold_first="RDC ANVISA 222/2018 — ")
    add_bullet(doc, "Define que produtores rurais devem devolver embalagens vazias com "
               "tríplice lavagem em até um ano após a compra.",
               bold_first="Lei 9.974/2000 (embalagens agrícolas) — ")

    add_para(
        doc,
        "Para a administração pública e parceiros, o EcoDrop é, na prática, uma "
        "ferramenta de compliance: gera comprovação digital, datada e auditável de "
        "cada descarte feito pela população, em conformidade com toda essa "
        "legislação.",
        bold=True,
    )

    add_pagebreak(doc)

    # ============ 2. A SOLUÇÃO ============
    add_heading(doc, "2. A Solução: EcoDrop", level=1)

    add_heading(doc, "2.1. O que é, em linguagem direta", level=2)
    add_para(
        doc,
        "O EcoDrop é um aplicativo (web/PWA — funciona no celular sem precisar baixar "
        "da loja) gratuito e voltado para o cidadão comum. Nele, o usuário cadastra-se "
        "uma vez, escolhe o que pretende descartar (medicamentos, embalagens "
        "agrícolas ou ambos) e a partir daí o uso é totalmente focado em três coisas: "
        "encontrar o ponto, escanear o QR e resgatar benefícios.",
    )

    add_heading(doc, "2.2. Como funciona — em 3 passos", level=2)

    steps_table = doc.add_table(rows=1, cols=3)
    steps_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    steps = [
        ("01", "Encontre", "O cidadão abre o mapa no app e vê os pontos de coleta "
         "parceiros mais próximos — farmácias, cooperativas, UBSs e o EcoPonto "
         "Municipal. Filtra por tipo (medicamento ou agrícola)."),
        ("02", "Escaneie", "No ponto de coleta, o parceiro entrega o material no "
         "coletor e gera um QR Code único pelo painel administrativo. O cidadão "
         "aponta a câmera, escaneia e o sistema confirma."),
        ("03", "Resgate", "Os pontos caem na hora na conta do usuário. Ele acumula, "
         "sobe de nível e troca por descontos em parceiros, mudas nativas e brindes."),
    ]
    for i, (n, t, d) in enumerate(steps):
        cell = steps_table.cell(0, i)
        set_cell_bg(cell, LIGHT_BG)
        set_cell_borders(cell, color="A7F3D0", sz=6)
        pn = cell.paragraphs[0]
        rn = pn.add_run(n)
        rn.bold = True
        rn.font.size = Pt(28)
        rn.font.color.rgb = PRIMARY
        rn.font.name = "Calibri"
        pt = cell.add_paragraph()
        rt = pt.add_run(t)
        rt.bold = True
        rt.font.size = Pt(14)
        rt.font.color.rgb = DARK
        rt.font.name = "Calibri"
        pd = cell.add_paragraph()
        rd = pd.add_run(d)
        rd.font.size = Pt(10)
        rd.font.color.rgb = MUTED
        rd.font.name = "Calibri"

    doc.add_paragraph()

    add_heading(doc, "2.3. Princípios que orientam o produto", level=2)
    add_bullet(doc, "atrito mínimo, recompensa máxima. Se uma tela demora mais "
               "de 10 segundos para entender, foi mal feita.",
               bold_first="Simples — ")
    add_bullet(doc, "o QR Code é único, assinado digitalmente, válido por "
               "apenas 10 minutos e não pode ser reutilizado. Não há como burlar.",
               bold_first="Honesto — ")
    add_bullet(doc, "CPF é criptografado em repouso e exibido sempre mascarado "
               "(ex.: 123.***.***-45). Conforme a LGPD desde o primeiro cadastro.",
               bold_first="Privado — ")
    add_bullet(doc, "design pensado para o celular antes do desktop. O brasileiro "
               "acessa internet pelo celular — o produto respeita essa realidade.",
               bold_first="Mobile-first — ")
    add_bullet(doc, "cada descarte vira número: quilos evitados, descartes feitos, "
               "pontos acumulados. Geram relatório para a associação.",
               bold_first="Mensurável — ")

    add_pagebreak(doc)

    # ============ 3. FUNCIONALIDADES ============
    add_heading(doc, "3. Funcionalidades em detalhe", level=1)

    add_heading(doc, "3.1. Cadastro em 3 passos", level=2)
    add_para(
        doc,
        "O cadastro foi desenhado para ser concluído em menos de 1 minuto. É "
        "dividido em três etapas curtas — barra de progresso no topo mostra "
        "exatamente onde o usuário está:",
    )
    add_bullet(doc, "nome, email e senha.", bold_first="Etapa 1 — Conta: ")
    add_bullet(doc, "CPF e endereço. O CEP é digitado e o sistema busca rua, "
               "bairro e cidade automaticamente (integração ViaCEP).",
               bold_first="Etapa 2 — Identificação: ")
    add_bullet(doc, "escolha entre Medicamentos, Produtos agrícolas ou Ambos. "
               "Personaliza filtros e recomendações no app.",
               bold_first="Etapa 3 — Perfil de descarte: ")

    add_para(
        doc,
        "Após o cadastro, o usuário passa por um onboarding visual de 3 telas "
        "que explica o ciclo encontre → escaneie → ganhe, garantindo que ele "
        "saiba o que fazer no primeiro descarte.",
    )

    add_heading(doc, "3.2. Mapa interativo de pontos de coleta", level=2)
    add_para(
        doc,
        "O cidadão vê todos os pontos parceiros plotados em um mapa real "
        "(tecnologia Leaflet/OpenStreetMap, sem custo de licença), com filtros "
        "por tipo de descarte. Para cada ponto, ele acessa endereço completo, "
        "horário de funcionamento, descrição e um botão Como chegar que abre "
        "rota direta no Google Maps.",
    )
    add_para(
        doc,
        "O mapa de seed inicial já contempla 10 parceiros em Cariacica, "
        "incluindo Drogasil (Shopping Moxuara), Pague Menos (Itacibá), "
        "Coopeavi (Porto de Santana), UBS Alto Lage e o EcoPonto Municipal. "
        "Novos parceiros podem ser cadastrados a qualquer momento.",
        italic=True,
    )

    add_heading(doc, "3.3. Scanner QR Code seguro", level=2)
    add_para(
        doc,
        "Esta é a parte do produto que evita fraude — e por isso é tratada com "
        "rigor técnico, mas a experiência do usuário é simples como qualquer leitor "
        "de QR.",
    )
    add_para(
        doc,
        "No parceiro, um painel administrativo permite ao funcionário selecionar "
        "o tipo de produto recebido, o peso aproximado em quilos e gerar um QR "
        "Code único na hora. Esse QR Code:",
    )
    add_bullet(doc, "É um código digital assinado (JWT) — não pode ser falsificado.")
    add_bullet(doc, "Vale por apenas 10 minutos.")
    add_bullet(doc, "Pode ser escaneado uma única vez. Tentar reutilizar resulta em "
               "erro QR já utilizado.")
    add_bullet(doc, "Vincula o descarte ao parceiro correto, ao produto correto e ao "
               "peso correto — informações que viram dado para relatórios.")

    add_para(
        doc,
        "Do lado do usuário, basta abrir o app, apontar a câmera e ver a "
        "confirmação 'descarte registrado, +X pontos'. Funciona em qualquer "
        "celular moderno com câmera.",
    )

    add_heading(doc, "3.4. Sistema de pontos transparente", level=2)
    add_para(
        doc,
        "A regra de pontuação é publicada e clara. O usuário sempre sabe "
        "quanto vai ganhar antes mesmo de escanear:",
    )
    add_table(
        doc,
        headers=["Categoria", "Base", "Bônus por peso", "Exemplo"],
        rows=[
            ["Medicamento vencido", "50 pontos", "+1 pt a cada 10g", "250g → 50 + 25 = 75 pts"],
            ["Embalagem agrícola", "30 pontos", "+1 pt a cada 10g", "1 kg → 30 + 100 = 130 pts"],
        ],
    )

    add_heading(doc, "3.5. Níveis de engajamento (gamificação)", level=2)
    add_para(
        doc,
        "Para criar hábito e não só ação pontual, o EcoDrop usa um sistema de "
        "níveis inspirado em programas de fidelidade aérea — quanto mais o "
        "usuário descarta, maior seu status:",
    )
    add_table(
        doc,
        headers=["Nível", "Faixa de pontos", "Mensagem ao usuário"],
        rows=[
            ["🌱 Iniciante", "0–499 pts", "Você acabou de começar. Continue para virar Eco Guardião."],
            ["🍃 Eco Guardião", "500–1.999 pts", "Você é parte ativa da solução. Próxima parada: Eco Hero."],
            ["🌳 Eco Hero", "2.000+ pts", "Você é referência. Ganha brindes exclusivos do nível."],
        ],
    )

    add_heading(doc, "3.6. Catálogo de benefícios (marketplace)", level=2)
    add_para(
        doc,
        "Os pontos não são abstratos — eles viram benefícios reais. O catálogo "
        "inicial inclui:",
    )
    add_bullet(doc, "200 pts — Muda nativa do Cerrado Capixaba (Secretaria de Meio Ambiente).")
    add_bullet(doc, "300 pts — 10% OFF em medicamentos de uso contínuo (Drogasil).")
    add_bullet(doc, "400 pts — 15% OFF em higiene pessoal (Pague Menos).")
    add_bullet(doc, "500 pts — R$ 20 OFF em insumos agrícolas (Coopeavi).")
    add_bullet(doc, "800 pts — Kit Eco-Bag EcoDrop (sacola ecológica + ímã).")
    add_bullet(doc, "2.000 pts — Camiseta Eco Hero (exclusiva para nível máximo).")

    add_para(
        doc,
        "Cada parceiro novo pode disponibilizar seu benefício no marketplace — "
        "abrindo um canal direto entre o programa e a base de clientes locais.",
    )

    add_heading(doc, "3.7. Perfil, histórico e impacto pessoal", level=2)
    add_para(
        doc,
        "No perfil, o usuário vê três coisas que dão senso de propósito: "
        "(i) total de pontos acumulados; (ii) quantidade de descartes realizados; "
        "e (iii) quantos quilos foram evitados de chegar ao lixo comum. O histórico "
        "registra cada descarte com data, parceiro e tipo de produto.",
    )

    add_heading(doc, "3.8. Privacidade e segurança", level=2)
    add_para(
        doc,
        "Em uma época em que dados de cidadãos vazam frequentemente, o EcoDrop "
        "foi construído desde o início com privacidade no centro:",
    )
    add_bullet(doc, "armazenado com criptografia AES-256-GCM e mostrado mascarado "
               "em todas as telas.",
               bold_first="CPF — ")
    add_bullet(doc, "senhas com hash bcrypt, sessão por JWT, conexões HTTPS.",
               bold_first="Autenticação — ")
    add_bullet(doc, "o usuário pode pedir exclusão de conta e dados a qualquer "
               "momento, conforme a LGPD.",
               bold_first="Direito ao esquecimento — ")
    add_bullet(doc, "ninguém vê CPF completo nem o que cada cidadão descartou "
               "individualmente. Os relatórios para a associação são agregados.",
               bold_first="Visibilidade controlada — ")

    add_pagebreak(doc)

    # ============ 4. JORNADA ============
    add_heading(doc, "4. Fluxo do usuário (jornada completa)", level=1)
    add_para(
        doc,
        "Para entender a experiência ponta a ponta, segue a jornada típica de "
        "um morador de Cariacica em sua primeira interação com o EcoDrop:",
    )

    add_table(
        doc,
        headers=["Etapa", "O que o usuário faz", "O que ele sente"],
        rows=[
            ["1. Descoberta",
             "Vê a campanha (banner no posto de saúde, panfleto da farmácia, post na rede social).",
             "Curiosidade. 'Parece que vou ganhar algo por jogar fora remédio velho?'"],
            ["2. Acesso",
             "Abre o link do navegador no celular. Sem precisar baixar da loja.",
             "Alívio. Sem fricção de instalação."],
            ["3. Cadastro",
             "Preenche nome, email, senha → CPF e CEP (auto-preenche endereço) → escolhe tipo de descarte.",
             "Confiança. 'Está pedindo só o essencial.'"],
            ["4. Onboarding",
             "Passa pelas 3 telas explicativas e cai no painel principal.",
             "Clareza. Sabe o que tem que fazer."],
            ["5. Mapa",
             "Abre o mapa, vê que tem uma drogaria a 3 quadras de casa. Toca em 'Como chegar'.",
             "Praticidade. Não precisa caçar onde ir."],
            ["6. Visita",
             "Vai ao parceiro. Entrega os medicamentos vencidos. O atendente gera o QR.",
             "Validação. Está sendo bem atendido — o programa é real."],
            ["7. Scan",
             "Aponta a câmera no QR. Vê o pop-up '+75 pontos!'",
             "Recompensa imediata. Dopamina."],
            ["8. Resgate",
             "Volta para casa. Vê que pode trocar 300 pts por desconto em medicamento de uso contínuo.",
             "Satisfação. 'Vou continuar fazendo isso.'"],
            ["9. Compartilhamento",
             "Mostra para a vizinha. Recomenda nos grupos do bairro.",
             "Orgulho. Está sendo parte de algo bom."],
        ],
        col_widths=[Cm(2.5), Cm(7), Cm(6)],
    )

    add_highlight_box(
        doc,
        "O insight central:",
        "Sustentabilidade pura não muda comportamento em massa. Recompensa muda. "
        "O EcoDrop usa a recompensa como porta de entrada — e quando o cidadão "
        "vê o número de quilos evitados subindo, a motivação ambiental nasce "
        "naturalmente como consequência, não como pré-requisito.",
    )

    add_pagebreak(doc)

    # ============ 5. COMPARATIVO ============
    add_heading(doc, "5. Comparativo com soluções de mercado", level=1)

    add_para(
        doc,
        "O EcoDrop não nasce no vácuo — existem outras iniciativas brasileiras de "
        "logística reversa digital. A comparação mostra onde o EcoDrop é igual, "
        "onde é diferente e onde é único.",
    )

    add_table(
        doc,
        headers=["Solução", "Foco", "Modelo", "Onde o EcoDrop se diferencia"],
        rows=[
            ["Cataki", "Conecta gerador de resíduo a catador (recicláveis).",
             "Tinder da reciclagem — dois lados.",
             "EcoDrop foca em resíduos PERIGOSOS (remédios e agrotóxicos), não recicláveis convencionais."],
            ["AMBIPAR Triciclo", "App de reciclagem doméstica com cashback.",
             "Pontos viram crédito em conta de luz, celular, transporte.",
             "EcoDrop é hiper-local (Cariacica/ES) com parceiros físicos da cidade — não desconto genérico nacional."],
            ["Sistema Campo Limpo (inpEV)", "Logística reversa de embalagens agrícolas.",
             "Operação business-to-business via cooperativas.",
             "EcoDrop traz o produtor rural pequeno ao mesmo app que a dona de casa — interface única."],
            ["EcoMed Brasil", "Diretório de pontos de coleta de medicamentos.",
             "Site informativo — mostra onde descartar.",
             "EcoDrop não só mostra onde — gera transação verificável com QR + recompensa imediata."],
            ["Coletor da farmácia (PNRS)",
             "Caixa coletora obrigatória em farmácias com 100k+ hab.",
             "Cumprimento legal, sem incentivo ao cidadão.",
             "EcoDrop adiciona a camada que falta: motivo para o cidadão usar e dado para o parceiro provar."],
        ],
    )

    add_heading(doc, "Resumo do posicionamento", level=2)
    add_para(
        doc,
        "Nenhum dos concorrentes diretos combina, em uma só plataforma:",
        bold=True,
    )
    add_bullet(doc, "Foco em resíduos perigosos (remédios + agrícolas).")
    add_bullet(doc, "Recompensa imediata e rastreável.")
    add_bullet(doc, "QR Code anti-fraude com validade curta.")
    add_bullet(doc, "Marketplace de benefícios com parceiros locais.")
    add_bullet(doc, "Cumprimento explícito da legislação PNRS + RDC ANVISA.")
    add_bullet(doc, "Dados auditáveis para a administração pública.")

    add_pagebreak(doc)

    # ============ 6. PORQUE O ASSOCIADO ============
    add_heading(doc, "6. Por que o associado vai querer usar", level=1)
    add_para(
        doc,
        "Conversamos com perfis típicos para entender a motivação real. A "
        "resposta varia, mas todas convergem para um benefício tangível:",
    )

    add_heading(doc, "Persona 1 — Dona Maria, 58, aposentada", level=2)
    add_para(
        doc,
        "“Eu tenho uma caixa de remédio cheia de coisa vencida. Eu sei que não pode "
        "jogar no lixo, mas também não vou de farmácia em farmácia perguntando "
        "quem aceita. Se o aplicativo me mostra onde tem e ainda me dá desconto "
        "no remédio que eu uso todo mês, é mais que justo.”",
        italic=True,
    )
    add_bullet(doc, "Reduz custo do remédio de uso contínuo.", bold_first="Benefício direto: ")
    add_bullet(doc, "Sente que está fazendo o certo e ainda economiza.", bold_first="Benefício emocional: ")

    add_heading(doc, "Persona 2 — Carlos, 34, pequeno produtor rural", level=2)
    add_para(
        doc,
        "“Eu tenho que devolver as embalagens vazias por lei, mas perco tempo indo "
        "até a cooperativa só para isso. Se o aplicativo já me diz qual cooperativa "
        "está aberta hoje e ainda me dá desconto na próxima compra de defensivo, "
        "vale a viagem.”",
        italic=True,
    )
    add_bullet(doc, "Cumpre obrigação legal sem dor de cabeça.", bold_first="Benefício direto: ")
    add_bullet(doc, "Reduz custo de insumo (defensivos, fertilizantes).", bold_first="Benefício financeiro: ")
    add_bullet(doc, "Comprovante digital se for fiscalizado.", bold_first="Benefício de compliance: ")

    add_heading(doc, "Persona 3 — Júlia, 27, marketing digital, mora em condomínio", level=2)
    add_para(
        doc,
        "“Eu sempre gostei da ideia de reciclar, mas é tudo muito chato. Cataki é mais "
        "para garrafa e caixa de pizza. Aqui eu posso resolver a caixinha de remédio "
        "da minha mãe, ganhar uma camiseta e ainda postar no Instagram que sou Eco "
        "Hero. É social, é prático.”",
        italic=True,
    )
    add_bullet(doc, "Recompensa social — virar referência entre amigos.", bold_first="Benefício de identidade: ")
    add_bullet(doc, "Status visível no perfil (Iniciante → Eco Hero).", bold_first="Benefício gamificado: ")

    add_pagebreak(doc)

    # ============ 7. PORQUE A ASSOCIAÇÃO ============
    add_heading(doc, "7. Por que a associação vai querer adotar", level=1)
    add_para(
        doc,
        "Do ponto de vista de uma associação de moradores, cooperativa, sindicato "
        "rural ou da própria administração pública, o EcoDrop entrega valores que "
        "vão muito além do impacto ambiental:",
    )

    add_heading(doc, "7.1. Compliance automatizado", level=2)
    add_para(
        doc,
        "Cada descarte gera um registro digital com data, ponto de coleta, tipo "
        "de produto e peso aproximado. Isso significa:",
    )
    add_bullet(doc, "Comprovação de cumprimento da PNRS sem coleta manual de "
               "papelada.")
    add_bullet(doc, "Relatórios prontos para auditoria municipal ou estadual.")
    add_bullet(doc, "Métricas para incluir em relatório anual de sustentabilidade "
               "(ESG).")

    add_heading(doc, "7.2. Engajamento da base", level=2)
    add_para(
        doc,
        "Associações sofrem para criar pertencimento. O EcoDrop dá um motivo "
        "prático e recorrente para o associado interagir com a associação:",
    )
    add_bullet(doc, "A associação pode oferecer benefícios exclusivos no marketplace.")
    add_bullet(doc, "Comunicação contextualizada: 'você ainda tem 200 pts vencendo, "
               "venha trocar'.")
    add_bullet(doc, "Espaço para campanhas temáticas (Outubro Rosa, Dia do Meio "
               "Ambiente) com bônus de pontos.")

    add_heading(doc, "7.3. Diferencial competitivo e branding", level=2)
    add_para(
        doc,
        "Adotar um programa moderno de logística reversa posiciona a entidade "
        "como referência no Espírito Santo. Para a Prefeitura de Cariacica, "
        "especificamente, é uma oportunidade de:",
    )
    add_bullet(doc, "Pleitear premiações municipais de sustentabilidade.")
    add_bullet(doc, "Atrair recursos de fundos ambientais (FNMA, FUNDOÁGUAS).")
    add_bullet(doc, "Diferenciar Cariacica dos demais municípios da Região "
               "Metropolitana da Grande Vitória.")
    add_bullet(doc, "Ampliar capilaridade da política pública ambiental sem "
               "expansão proporcional de custo operacional.")

    add_heading(doc, "7.4. Dados que viram decisão", level=2)
    add_para(
        doc,
        "Painéis administrativos (já previstos na arquitetura) podem mostrar:",
    )
    add_bullet(doc, "Bairros com mais ou menos adesão — onde concentrar campanha.")
    add_bullet(doc, "Tipos de produto mais descartados — onde firmar nova parceria.")
    add_bullet(doc, "Pontos com gargalo — onde aumentar capacidade.")
    add_bullet(doc, "Toneladas evitadas no ano — número-âncora para imprensa e "
               "transparência.")

    add_pagebreak(doc)

    # ============ 8. MÉTRICAS ============
    add_heading(doc, "8. Métricas e indicadores de sucesso", level=1)
    add_para(
        doc,
        "Para acompanhar se o programa está funcionando, sugerimos os seguintes "
        "indicadores — todos coletáveis automaticamente pela plataforma:",
    )

    add_heading(doc, "8.1. Indicadores de adoção", level=2)
    add_table(
        doc,
        headers=["Indicador", "Meta sugerida (12 meses)", "Por que importa"],
        rows=[
            ["Cadastros ativos", "5.000 usuários", "1,4% da população de Cariacica — base sólida"],
            ["Descartes/mês", "1.500 no 6º mês", "Mostra que o hábito está se formando"],
            ["Pontos resgatados / pontos ganhos", "≥ 60%", "Indica que o marketplace é atrativo"],
            ["Taxa de retorno (M2)", "≥ 35%", "Usuário voltou no segundo mês — chave de retenção"],
        ],
    )

    add_heading(doc, "8.2. Indicadores de impacto ambiental", level=2)
    add_table(
        doc,
        headers=["Indicador", "Cálculo automático", "Comunicação"],
        rows=[
            ["Kg de medicamentos evitados", "Soma de pesos de descartes MEDICATION",
             "'X kg que NÃO foram para o rio'"],
            ["Kg de embalagens agrícolas devolvidas", "Soma de pesos de descartes AGRICULTURAL",
             "'X embalagens com destinação correta'"],
            ["Litros de água potencialmente preservados",
             "Kg de medicamento × 450.000 L (referência ANVISA)",
             "Storytelling forte para imprensa e redes sociais"],
            ["Bairros com adesão", "Distinct(neighborhood) dos usuários ativos",
             "Mapa de calor para alocar campanhas"],
        ],
    )

    add_heading(doc, "8.3. Indicadores de rede de parceiros", level=2)
    add_table(
        doc,
        headers=["Indicador", "Meta", "Insight"],
        rows=[
            ["Nº de parceiros ativos", "Crescer de 10 para 40 em 12 meses",
             "Expansão geográfica do programa"],
            ["Descartes por parceiro/mês", "≥ 30 em média",
             "Volume justifica investimento do parceiro em coletor"],
            ["Benefícios disponibilizados", "Crescer de 6 para 20 em 12 meses",
             "Mais opções = mais motivação para acumular pontos"],
        ],
    )

    add_pagebreak(doc)

    # ============ 9. BENEFÍCIOS ============
    add_heading(doc, "9. Benefícios consolidados por stakeholder", level=1)

    add_heading(doc, "Para o associado / cidadão", level=2)
    add_bullet(doc, "Economia real em farmácia e em insumos agrícolas.")
    add_bullet(doc, "Sente-se parte da solução, com prova mensurável (kg evitados).")
    add_bullet(doc, "Aprende, no uso, o que pode e não pode descartar.")
    add_bullet(doc, "Acesso a brindes, mudas e experiências exclusivas.")
    add_bullet(doc, "Privacidade respeitada (LGPD) — não vira mais um cadastro vazado.")

    add_heading(doc, "Para a associação / administração pública", level=2)
    add_bullet(doc, "Cumprimento documentado da PNRS e RDC 222/18.")
    add_bullet(doc, "Plataforma pronta — sem precisar contratar desenvolvimento do zero.")
    add_bullet(doc, "Canal direto e digital de relacionamento com associados.")
    add_bullet(doc, "Dados georreferenciados para política pública.")
    add_bullet(doc, "Diferencial em editais e premiações ambientais.")

    add_heading(doc, "Para a farmácia / cooperativa parceira", level=2)
    add_bullet(doc, "Aumento de tráfego — cidadão tem motivo para visitar.")
    add_bullet(doc, "Branding ambiental sem investimento em campanha própria.")
    add_bullet(doc, "Possibilidade de venda casada (resgate de cupom = compra).")
    add_bullet(doc, "Cumprimento automático da obrigação legal de coletor.")

    add_heading(doc, "Para a cidade de Cariacica", level=2)
    add_bullet(doc, "Redução mensurável de resíduos perigosos no lixo comum.")
    add_bullet(doc, "Imagem de cidade pioneira no ES em logística reversa digital.")
    add_bullet(doc, "Indicador concreto para o Plano Municipal de Saneamento.")
    add_bullet(doc, "Atração potencial de parceiros nacionais e federais.")

    add_pagebreak(doc)

    # ============ 10. PRÓXIMOS PASSOS ============
    add_heading(doc, "10. Próximos passos sugeridos", level=1)
    add_para(
        doc,
        "Com a base funcional do EcoDrop entregue (cadastro, mapa, scanner, "
        "pontos, níveis, catálogo e perfil), os próximos passos para virar um "
        "programa institucional em Cariacica são:",
    )

    add_heading(doc, "Curto prazo (30–60 dias)", level=3)
    add_bullet(doc, "Validação operacional com 3 parceiros piloto (1 farmácia, 1 "
               "cooperativa, 1 UBS).")
    add_bullet(doc, "Treinamento dos atendentes para gerar QR Code (10 minutos).")
    add_bullet(doc, "Material de comunicação no ponto (cartaz, folder, adesivo).")
    add_bullet(doc, "Campanha de lançamento em redes sociais da associação/prefeitura.")

    add_heading(doc, "Médio prazo (3–6 meses)", level=3)
    add_bullet(doc, "Expansão para 20 parceiros cobrindo todos os bairros principais.")
    add_bullet(doc, "Painel administrativo público — transparência das toneladas evitadas.")
    add_bullet(doc, "Convites a empresas locais para entrarem como patrocinadoras de "
               "benefícios.")
    add_bullet(doc, "Campanhas temáticas mensais (Janeiro Branco, Outubro Rosa, etc).")

    add_heading(doc, "Longo prazo (12 meses+)", level=3)
    add_bullet(doc, "Expansão regional para outros municípios da Grande Vitória.")
    add_bullet(doc, "Integração com selo verde estadual (caso o ES adote certificação).")
    add_bullet(doc, "Versão para escolas — gamificação por turma como o Cathartes faz.")
    add_bullet(doc, "Programa de embaixadores Eco Hero para líderes comunitários.")

    add_pagebreak(doc)

    # ============ FECHAMENTO ============
    add_heading(doc, "Em uma página: por que apoiar o EcoDrop", level=1)

    add_para(
        doc,
        "O EcoDrop é uma plataforma que une três forças que normalmente não "
        "andam juntas: rigor legal, design de produto moderno e incentivo "
        "econômico tangível. Ele resolve um problema ambiental real (medicamento "
        "no lixo contaminando rio capixaba) usando uma mecânica que já provou "
        "funcionar (programa de pontos), em uma cidade que tem todos os "
        "ingredientes para ser case de referência (Cariacica concentra urbano e "
        "rural, tem 357 mil habitantes, e está dentro da Região Metropolitana "
        "da Grande Vitória).",
        bold=True,
    )

    add_highlight_box(
        doc,
        "Em três frases:",
        "(1) O EcoDrop transforma uma obrigação em uma recompensa. "
        "(2) Ele entrega ao cidadão economia, ao parceiro frequência e à "
        "administração pública dados auditáveis. "
        "(3) Não há, hoje, no Espírito Santo, nenhuma outra solução que "
        "combine esses três valores em um único produto.",
    )

    add_para(doc, " ")
    add_para(doc, " ")

    add_para(
        doc,
        "Documento elaborado para subsidiar conversas com áreas de "
        "administração, marketing, parcerias e sustentabilidade. "
        "Para detalhes técnicos sobre a implementação, consulte a documentação "
        "do produto (CLAUDE.md) e o repositório de código.",
        italic=True,
        size=10,
        color=MUTED,
    )

    out = Path(__file__).parent / "EcoDrop_Documento_de_Negocio.docx"
    doc.save(out)
    print(f"OK: documento gerado em {out}")
    return out


if __name__ == "__main__":
    build()
