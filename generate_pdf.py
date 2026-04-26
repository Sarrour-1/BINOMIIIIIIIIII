# -*- coding: utf-8 -*-
from fpdf import FPDF

def s(text):
    """Sanitize text: replace chars outside latin-1 with ASCII equivalents."""
    replacements = {
        '—': ' - ', '–': '-',
        '‘': "'", '’': "'",
        '“': '"', '”': '"',
        '…': '...',
        '«': '"', '»': '"',
        '─': '-', '━': '=',
        '│': '|', '┃': '|',
        '┌': '+', '┏': '+',
        '┐': '+', '┓': '+',
        '└': '+', '┗': '+',
        '┘': '+', '┛': '+',
        '├': '+', '┣': '+',
        '┤': '+', '┫': '+',
        '┬': '+', '┼': '+',
        '═': '=', '║': '|',
        '╔': '+', '╗': '+',
        '╚': '+', '╝': '+',
        '╠': '+', '╣': '+',
        '╦': '+', '╩': '+',
        '╬': '+',
        '▶': '>',
        '→': '->',
        '←': '<-',
        '•': '-',
        'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
        'à': 'a', 'â': 'a', 'ä': 'a',
        'î': 'i', 'ï': 'i',
        'ô': 'o', 'ö': 'o',
        'ù': 'u', 'û': 'u', 'ü': 'u',
        'ç': 'c',
        'É': 'E', 'È': 'E', 'Ê': 'E',
        'À': 'A', 'Â': 'A',
        'Î': 'I', 'Ï': 'I',
        'Ô': 'O', 'Ö': 'O',
        'Ù': 'U', 'Û': 'U', 'Ü': 'U',
        'Ç': 'C',
    }
    result = []
    for ch in text:
        if ord(ch) <= 255:
            result.append(ch)
        else:
            result.append(replacements.get(ch, '?'))
    return ''.join(result)


class BinomiPDF(FPDF):
    def header(self):
        if self.page_no() == 1:
            return
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(150, 150, 150)
        self.cell(0, 8, "Binomi - Workflow Complet de la Plateforme", align="L")
        self.cell(0, 8, f"Page {self.page_no()}", align="R")
        self.ln(2)
        self.set_draw_color(220, 220, 220)
        self.line(self.l_margin, self.get_y(), self.w - self.r_margin, self.get_y())
        self.ln(4)
        self.set_text_color(0, 0, 0)

    def footer(self):
        self.set_y(-12)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(150, 150, 150)
        self.cell(0, 8, "Avril 2026 - Binomi Colocation Platform", align="C")

    def section_title(self, num, title):
        self.set_font("Helvetica", "B", 14)
        self.set_fill_color(37, 99, 235)
        self.set_text_color(255, 255, 255)
        label = f"  {num}. {title}" if num else f"  {title}"
        self.cell(0, 10, s(label), fill=True, ln=True)
        self.set_text_color(0, 0, 0)
        self.ln(3)

    def sub_title(self, title):
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(37, 99, 235)
        self.cell(0, 8, s(title), ln=True)
        self.set_text_color(0, 0, 0)
        self.set_draw_color(37, 99, 235)
        self.line(self.l_margin, self.get_y(), self.l_margin + 60, self.get_y())
        self.set_draw_color(0, 0, 0)
        self.ln(4)

    def body_text(self, text, indent=0):
        self.set_font("Helvetica", "", 10)
        self.set_x(self.l_margin + indent)
        self.multi_cell(0, 5.5, s(text))
        self.ln(1)

    def code_block(self, code):
        self.set_font("Courier", "", 8)
        self.set_fill_color(245, 245, 245)
        self.set_draw_color(200, 200, 200)
        self.set_text_color(30, 30, 30)
        x = self.l_margin
        w = self.w - self.l_margin - self.r_margin
        lines = s(code).split("\n")
        total_h = len(lines) * 4.5 + 4
        if self.get_y() + total_h > self.h - self.b_margin - 10:
            self.add_page()
        self.rect(x, self.get_y(), w, total_h, style="DF")
        self.set_xy(x + 2, self.get_y() + 2)
        for line in lines:
            self.set_x(x + 2)
            self.cell(w - 4, 4.5, line, ln=True)
        self.set_text_color(0, 0, 0)
        self.set_draw_color(0, 0, 0)
        self.ln(3)

    def table_header(self, cols, widths):
        self.set_font("Helvetica", "B", 9)
        self.set_fill_color(37, 99, 235)
        self.set_text_color(255, 255, 255)
        for col, w in zip(cols, widths):
            self.cell(w, 7, s(col), border=1, fill=True, align="C")
        self.ln()
        self.set_text_color(0, 0, 0)

    def table_row(self, cells, widths, fill=False):
        self.set_font("Helvetica", "", 9)
        self.set_fill_color(240, 245, 255) if fill else self.set_fill_color(255, 255, 255)
        for cell, w in zip(cells, widths):
            self.cell(w, 6, s(cell), border=1, fill=fill)
        self.ln()

    def workflow_block(self, text):
        self.set_font("Courier", "", 8)
        self.set_fill_color(30, 30, 30)
        self.set_text_color(180, 255, 180)
        x = self.l_margin
        w = self.w - self.l_margin - self.r_margin
        lines = s(text).strip().split("\n")
        total_h = len(lines) * 4.5 + 6
        if self.get_y() + total_h > self.h - self.b_margin - 10:
            self.add_page()
        self.rect(x, self.get_y(), w, total_h, style="DF")
        self.set_xy(x + 3, self.get_y() + 3)
        for line in lines:
            self.set_x(x + 3)
            self.cell(w - 6, 4.5, line, ln=True)
        self.set_text_color(0, 0, 0)
        self.set_fill_color(255, 255, 255)
        self.ln(3)


pdf = BinomiPDF(orientation="P", unit="mm", format="A4")
pdf.set_auto_page_break(auto=True, margin=15)
pdf.set_margins(15, 15, 15)

# PAGE DE TITRE
pdf.add_page()
pdf.set_fill_color(37, 99, 235)
pdf.rect(0, 0, 210, 80, style="F")

pdf.set_font("Helvetica", "B", 36)
pdf.set_text_color(255, 255, 255)
pdf.set_y(22)
pdf.cell(0, 14, "BINOMI", align="C", ln=True)

pdf.set_font("Helvetica", "", 16)
pdf.cell(0, 10, "Plateforme de Colocation en Tunisie", align="C", ln=True)

pdf.set_font("Helvetica", "I", 12)
pdf.cell(0, 8, "Workflow Complet & Collections MongoDB", align="C", ln=True)

pdf.set_fill_color(255, 255, 255)
pdf.set_text_color(0, 0, 0)
pdf.set_y(90)

pdf.set_font("Helvetica", "", 11)
infos = [
    ("Document", "Workflow complet de la plateforme"),
    ("Date", "Avril 2026"),
    ("Auteur", "Sarra Brahmi"),
    ("Stack Backend", "Spring Boot 3 / Java 17"),
    ("Base de donnees", "MongoDB - base BINOMI"),
    ("Authentification", "JWT + Verification e-mail (SMTP)"),
]
for label, val in infos:
    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(55, 8, s(label + " :"), ln=False)
    pdf.set_font("Helvetica", "", 11)
    pdf.cell(0, 8, s(val), ln=True)

pdf.set_y(175)
pdf.set_fill_color(37, 99, 235)
pdf.rect(0, 175, 210, 2, style="F")

pdf.set_font("Helvetica", "I", 10)
pdf.set_text_color(80, 80, 80)
pdf.set_y(180)
pdf.cell(0, 8, "Document prepare a l'attention de l'encadrant", align="C", ln=True)

# TABLE DES MATIERES
pdf.add_page()
pdf.section_title("", "Table des matieres")
toc = [
    ("1.", "Presentation generale"),
    ("2.", "Collections MongoDB (8 collections)"),
    ("  2.1", "users"),
    ("  2.2", "colocPost"),
    ("  2.3", "colocation_spaces"),
    ("  2.4", "messages"),
    ("  2.5", "budget_expenses"),
    ("  2.6", "calendar_events"),
    ("  2.7", "notifications"),
    ("  2.8", "tasks"),
    ("3.", "Workflow complet - Phase par phase"),
    ("  3.1", "Inscription et verification e-mail"),
    ("  3.2", "Completion du profil"),
    ("  3.3", "Publication d'une annonce"),
    ("  3.4", "Recherche et candidature"),
    ("  3.5", "Acceptation et creation de l'espace"),
    ("  3.6", "Vie dans l'espace de colocation"),
    ("  3.7", "Administration"),
    ("4.", "Tableau des endpoints REST"),
    ("5.", "Securite"),
    ("6.", "Relations entre collections"),
]
for num, title in toc:
    bold = "B" if not num.startswith("  ") else ""
    pdf.set_font("Helvetica", bold, 10)
    pdf.cell(20, 7, s(num))
    pdf.cell(0, 7, s(title), ln=True)

# SECTION 1 : PRESENTATION
pdf.add_page()
pdf.section_title("1", "Presentation generale")
pdf.body_text(
    "Binomi est une plateforme web de mise en relation pour la colocation en Tunisie. "
    "Elle permet a des etudiants et travailleurs de trouver une colocation compatible, "
    "puis de gerer leur espace de vie partage (messagerie, budget, calendrier, taches)."
)
pdf.ln(2)

pdf.sub_title("Stack technique")
headers = ["Composant", "Technologie", "Detail"]
widths = [40, 50, 90]
pdf.table_header(headers, widths)
rows = [
    ("Backend", "Spring Boot 3", "Java 17 - port 8080"),
    ("Base de donnees", "MongoDB", "Base BINOMI - localhost:27017"),
    ("Authentification", "JWT + BCrypt", "Expiration 24h / hashage mot de passe"),
    ("Email", "SMTP Gmail", "binomiadmin@gmail.com - verification compte"),
    ("Communication", "SSE", "Server-Sent Events pour le chat temps reel"),
    ("Fichiers", "Multipart Upload", "Images annonces & avatars - limite 10 Mo"),
    ("Frontend", "React / Next.js", "Communication via API REST"),
]
for i, row in enumerate(rows):
    pdf.table_row(row, widths, fill=(i % 2 == 0))
pdf.ln(4)

# SECTION 2 : COLLECTIONS MONGODB
pdf.section_title("2", "Collections MongoDB")
pdf.body_text("La base BINOMI contient 8 collections. Chaque section presente la structure et un exemple de document.")
pdf.ln(2)

cols_tab = ["Collection MongoDB", "Classe Java", "Description"]
wt = [52, 60, 68]
pdf.table_header(cols_tab, wt)
rows_col = [
    ("users", "User", "Comptes utilisateurs (etudiants, travailleurs, admins)"),
    ("colocPost", "ColocPost", "Annonces de colocation publiees par les proprietaires"),
    ("colocation_spaces", "ColocationSpace", "Espaces de vie partages actifs entre colocataires"),
    ("messages", "Message", "Messages de groupe et messages prives dans un espace"),
    ("budget_expenses", "BudgetExpense", "Depenses partagees et suivi financier"),
    ("calendar_events", "CalendarEvent", "Evenements du calendrier commun de la maison"),
    ("notifications", "Notification", "Notifications pour candidatures et invitations"),
    ("tasks", "Task", "Taches menageres assignees aux membres"),
]
for i, r in enumerate(rows_col):
    pdf.table_row(r, wt, fill=(i % 2 == 0))
pdf.ln(6)

# 2.1 users
pdf.sub_title("2.1  Collection  users")
pdf.body_text("Stocke tous les comptes utilisateurs. L'authentification Spring Security s'appuie sur ce modele.")
pdf.code_block("""{
  "_id": "69d2703ec3085817b6f932ab",
  "email": "ahmed.ben.ali@gmail.com",
  "password": "$2a$10$hashedPassword...",
  "firstName": "Ahmed",
  "lastName": "Ben Ali",
  "phone": "+216 22 345 678",
  "cin": "12345678",
  "genre": "Homme",
  "role": "STUDENT",
  "ville": "Tunis",
  "active": true,
  "emailVerified": true,
  "profileComplete": 85,
  "avatarUrl": "http://localhost:8080/uploads/avatar_69d2703e.jpg",
  "roles": ["ROLE_USER"],
  "verificationCode": null,
  "verificationCodeExpiry": null,
  "preferences": {
    "budget": "400-600 DT",
    "ville": "Tunis",
    "colocs": "2-3",
    "horaire": "Matinal",
    "ambiance": "Calme",
    "proprete": "Tres propre",
    "cuisine": "Souvent",
    "fumeur": "Non",
    "animaux": "Non",
    "bio": "Etudiant en informatique, cherche coloc calme."
  },
  "createdAt": "2026-04-01T10:30:00.000+00:00",
  "_class": "com.binomi.colocation.model.User"
}""")

# 2.2 colocPost
pdf.add_page()
pdf.sub_title("2.2  Collection  colocPost")
pdf.body_text("Annonces de colocation. Cycle de vie : PENDING -> APPROVED / REJECTED. "
              "Contient les candidatures avec tous les details du candidat.")
pdf.code_block("""{
  "_id": "69e1234567890abcdef12345",
  "Nom": "Appartement lumineux Lac 2",
  "Description": "Bel appartement 3 chambres, quartier calme, proche transport.",
  "Region": "Tunis",
  "Departement": "Ariana",
  "Emplacement": "Lac 2, Residence Les Pins",
  "Price": 450.0,
  "Superficie": 120.0,
  "Chambres": 3,
  "Type": "Etudiant",
  "Disponible": "oui",
  "Capacite": 3,
  "Colocataires": 1,
  "imageURL": "http://localhost:8080/uploads/post_69e12345.jpg",
  "status": "APPROVED",
  "typeChambre": "Chambre privee",
  "budget": 500,
  "nombreColoc": 2,
  "proprietaireId": "69d2703ec3085817b6f932ab",
  "proprietaire": {
    "id": "69d2703ec3085817b6f932ab",
    "firstName": "Ahmed",
    "lastName": "Ben Ali",
    "email": "ahmed.ben.ali@gmail.com",
    "phone": "+216 22 345 678"
  },
  "visible": true,
  "accessCode": "COL-2024",
  "validated": true,
  "candidatureIds": ["69d2703ec3085817b6f93300"],
  "candidaturesDetails": [{
    "userId": "69d2703ec3085817b6f93300",
    "firstName": "Sarra",
    "lastName": "Brahmi",
    "email": "sarra@gmail.com",
    "status": "ACCEPTED",
    "appliedAt": "2026-04-10T14:00:00.000+00:00"
  }],
  "createdAt": "2026-04-05T09:00:00.000+00:00",
  "updatedAt": "2026-04-12T11:30:00.000+00:00",
  "_class": "com.binomi.colocation.model.ColocPost"
}""")

# 2.3 colocation_spaces
pdf.sub_title("2.3  Collection  colocation_spaces")
pdf.body_text("Espace de vie partage cree apres acceptation d'un candidat. "
              "Lie a une annonce, regroupe les membres avec un code unique de 6 caracteres.")
pdf.code_block("""{
  "_id": "69d2703ec3085817b6f932cb",
  "postId": "69e1234567890abcdef12345",
  "postTitre": "Appartement lumineux Lac 2",
  "code": "X7K9PQ",
  "memberIds": [
    "69d2703ec3085817b6f932ab",
    "69d2703ec3085817b6f93300"
  ],
  "memberNames": {
    "69d2703ec3085817b6f932ab": "Ahmed Ben Ali",
    "69d2703ec3085817b6f93300": "Sarra Brahmi"
  },
  "loyer": 450.0,
  "createdAt": "2026-04-13T08:00:00.000+00:00",
  "_class": "com.binomi.colocation.model.ColocationSpace"
}""")

# 2.4 messages
pdf.add_page()
pdf.sub_title("2.4  Collection  messages")
pdf.body_text("Messages envoyes dans un espace de colocation. "
              "recipientId=null => message de groupe. recipientId renseigne => message prive.")

pdf.body_text("Message de groupe :")
pdf.code_block("""{
  "_id": "69e5678901234abcdef56789",
  "spaceId": "69d2703ec3085817b6f932cb",
  "senderId": "69d2703ec3085817b6f932ab",
  "senderName": "Ahmed Ben Ali",
  "content": "Reunion ce soir a 21h ?",
  "sentAt": "2026-04-22T18:45:00.000+00:00",
  "recipientId": null,
  "recipientName": null,
  "_class": "com.binomi.colocation.model.Message"
}""")

pdf.body_text("Message prive :")
pdf.code_block("""{
  "_id": "69e5678901234abcdef56790",
  "spaceId": "69d2703ec3085817b6f932cb",
  "senderId": "69d2703ec3085817b6f93300",
  "senderName": "Sarra Brahmi",
  "content": "Ahmed, peux-tu payer la facture cette fois ?",
  "sentAt": "2026-04-22T19:00:00.000+00:00",
  "recipientId": "69d2703ec3085817b6f932ab",
  "recipientName": "Ahmed Ben Ali",
  "_class": "com.binomi.colocation.model.Message"
}""")

# 2.5 budget_expenses
pdf.sub_title("2.5  Collection  budget_expenses")
pdf.body_text("Depenses communes d'un espace de colocation. "
              "splitAmong contient les IDs des membres qui partagent la depense.")
pdf.code_block("""{
  "_id": "69e9000011112222aaaa3333",
  "spaceId": "69d2703ec3085817b6f932cb",
  "label": "Facture electricite - Avril",
  "amount": 85.5,
  "category": "Electricite",
  "paidById": "69d2703ec3085817b6f932ab",
  "paidByName": "Ahmed Ben Ali",
  "splitAmong": [
    "69d2703ec3085817b6f932ab",
    "69d2703ec3085817b6f93300"
  ],
  "date": "2026-04-20",
  "createdAt": "2026-04-20T10:15:00.000+00:00",
  "_class": "com.binomi.colocation.model.BudgetExpense"
}""")

# 2.6 calendar_events
pdf.add_page()
pdf.sub_title("2.6  Collection  calendar_events")
pdf.body_text("Evenements du calendrier partage de la maison. "
              "memberId='all' => visible par tous les membres. memberId=userId => personnel.")
pdf.code_block("""{
  "_id": "69e9239380e1ac4341c91f5a",
  "title": "Reunion",
  "date": "2026-04-22",
  "time": "21:00",
  "color": "#22D3EE",
  "memberId": "all",
  "memberName": "Toute la maison",
  "houseId": "69d2703ec3085817b6f932cb",
  "createdById": "69d2703ec3085817b6f932ab",
  "createdAt": "2026-04-22T19:37:55.764+00:00",
  "_class": "com.binomi.colocation.model.CalendarEvent"
}""")

# 2.7 notifications
pdf.sub_title("2.7  Collection  notifications")
pdf.body_text("Notifications temps reel. Deux types : CANDIDATURE (nouvelle candidature recue) "
              "et SPACE_CREATED (candidature acceptee + code espace envoye).")
pdf.body_text("Notification de candidature :")
pdf.code_block("""{
  "_id": "69e7777788889999ccccdddd",
  "userId": "69d2703ec3085817b6f932ab",
  "candidat": "Sarra Brahmi",
  "postId": "69e1234567890abcdef12345",
  "postTitre": "Appartement lumineux Lac 2",
  "ville": "Tunis",
  "type": "CANDIDATURE",
  "spaceId": null,
  "spaceCode": null,
  "message": "Sarra Brahmi a postule a votre annonce.",
  "read": false,
  "appliedAt": "2026-04-10T14:00:00.000+00:00",
  "createdAt": "2026-04-10T14:00:05.000+00:00",
  "_class": "com.binomi.colocation.model.Notification"
}""")
pdf.body_text("Notification creation espace :")
pdf.code_block("""{
  "_id": "69e7777788889999cccceee0",
  "userId": "69d2703ec3085817b6f93300",
  "type": "SPACE_CREATED",
  "spaceId": "69d2703ec3085817b6f932cb",
  "spaceCode": "X7K9PQ",
  "message": "Candidature acceptee ! Rejoignez l'espace avec le code X7K9PQ.",
  "read": false,
  "createdAt": "2026-04-13T08:00:10.000+00:00",
  "_class": "com.binomi.colocation.model.Notification"
}""")

# 2.8 tasks
pdf.add_page()
pdf.sub_title("2.8  Collection  tasks")
pdf.body_text("Taches menageres attribuees aux membres d'un espace. "
              "done=true indique la tache accomplie. assignedToColor sert a l'affichage frontend.")
pdf.code_block("""{
  "_id": "69eaaaabbbbcccc11112222",
  "title": "Faire la vaisselle",
  "done": false,
  "dueDate": "2026-04-25",
  "assignedToId": "69d2703ec3085817b6f93300",
  "assignedToName": "Sarra Brahmi",
  "assignedToColor": "#F59E0B",
  "houseId": "69d2703ec3085817b6f932cb",
  "createdById": "69d2703ec3085817b6f932ab",
  "createdAt": "2026-04-23T09:00:00.000+00:00",
  "_class": "com.binomi.colocation.model.Task"
}""")

# SECTION 3 : WORKFLOW
pdf.add_page()
pdf.section_title("3", "Workflow complet - Phase par phase")

pdf.sub_title("3.1  Phase 1 - Inscription et verification e-mail")
pdf.body_text(
    "L'utilisateur s'inscrit via POST /api/auth/register. Un code de verification est envoye "
    "par e-mail. Apres validation via POST /api/auth/verify-email, il peut se connecter "
    "et obtenir un token JWT valable 24h."
)
pdf.workflow_block("""Utilisateur                    Backend                   Base MongoDB
     |                              |                              |
     |-- POST /api/auth/register -->|                              |
     |   { firstName, lastName,     |                              |
     |     email, password,         |-- Cree User (active=false) ->|
     |     role, ville ... }        |   emailVerified=false        |
     |                              |-- Envoie code par e-mail     |
     |<-- 200 "Verifiez votre mail" |                              |
     |                              |                              |
     |-- POST /api/auth/verify ---->|                              |
     |   { email, code }            |-- emailVerified=true ------->|
     |<-- 200 "E-mail verifie"      |                              |
     |                              |                              |
     |-- POST /api/auth/login ------>|                              |
     |   { email, password }        |-- Verifie mot de passe       |
     |<-- 200 { token, user }       |   Genere JWT (24h)           |""")

pdf.sub_title("3.2  Phase 2 - Completion du profil")
pdf.body_text(
    "Apres connexion, l'utilisateur complete son profil : informations personnelles, "
    "preferences de colocation (budget, ambiance, proprete...) et photo de profil. "
    "Le pourcentage profileComplete est recalcule a chaque mise a jour."
)
pdf.workflow_block("""Utilisateur (connecte)         Backend
     |                              |
     |-- PUT /api/users/me/profile ->|  Mise a jour infos personnelles
     |-- PUT /api/users/me/preferences ->|  Sauvegarde preferences coloc
     |   { budget, ville, fumeur,   |   Calcule profileComplete (%)
     |     animaux, ambiance ... }  |
     |-- POST /api/users/me/avatar ->|  Upload photo de profil
     |<-- UserDto profileComplete=100|""")

pdf.add_page()
pdf.sub_title("3.3  Phase 3 - Publication d'une annonce (Proprietaire)")
pdf.body_text(
    "Un proprietaire soumet une annonce (status=PENDING, visible=false). "
    "Un administrateur la modere et l'approuve ou la rejette. "
    "Une fois approuvee, l'annonce devient visible sur la plateforme."
)
pdf.workflow_block("""Proprietaire                   Backend                    Admin
     |                              |                              |
     |-- POST /api/posts ----------->|                              |
     |   multipart/form-data         |-- Cree ColocPost             |
     |   { titre, ville, loyer,     |   status=PENDING             |
     |     image, capacite ... }    |   visible=false              |
     |<-- 200 ColocPost cree        |                              |
     |                              |                              |
     |                              |<-- GET /api/admin/posts/pending
     |                              |<-- PUT /api/admin/posts/{id}/approve
     |                              |    status=APPROVED,visible=true
     |<-- Annonce publiee et visible|                              |""")

pdf.sub_title("3.4  Phase 4 - Recherche et candidature (Colocataire)")
pdf.body_text(
    "Le colocataire parcourt les annonces approuvees, peut utiliser le systeme de matching "
    "qui compare ses preferences avec les annonces, puis soumet une candidature. "
    "Une notification est automatiquement envoyee au proprietaire."
)
pdf.workflow_block("""Colocataire                    Backend
     |                              |
     |-- GET /api/posts ------------>|  Annonces approuvees + filtres
     |   ?ville=Tunis               |  (ville, recherche libre)
     |<-- Liste ColocPost           |
     |                              |
     |-- GET /api/colocposts/matches->|  Matching : compare preferences
     |                              |  utilisateur vs annonces
     |<-- Annonces compatibles      |
     |                              |
     |-- POST /api/posts/{id}/apply ->|
     |                              |-- Ajoute userId dans candidatureIds
     |                              |-- Cree Notification proprietaire
     |<-- 200 "Candidature envoyee" |""")

pdf.sub_title("3.5  Phase 5 - Acceptation et creation de l'espace")
pdf.body_text(
    "Le proprietaire accepte un candidat. Le backend cree automatiquement un ColocationSpace "
    "avec un code unique a 6 caracteres. Une notification SPACE_CREATED est envoyee au candidat "
    "avec le code pour rejoindre l'espace."
)
pdf.workflow_block("""Proprietaire               Backend                Colocataire accepte
     |                          |                          |
     |-- PUT /api/posts/{id}/   |                          |
     |   candidatures/{uid}/    |                          |
     |   status ---------------->|                          |
     |   { status: "ACCEPTED",  |-- Cree ColocationSpace   |
     |     code: "COL-2024" }   |   code unique (6 car.)   |
     |                          |-- Notif SPACE_CREATED -->|
     |<-- ColocPost mis a jour  |                          |
     |                          |   POST /api/spaces/join <|
     |                          |   { code: "X7K9PQ" }    |
     |                          |<-- ColocationSpace -----<|""")

# Phase 6
pdf.add_page()
pdf.sub_title("3.6  Phase 6 - Vie dans l'espace de colocation")
pdf.body_text(
    "Une fois dans l'espace, les colocataires ont acces a 4 fonctionnalites collaboratives : "
    "messagerie temps reel, budget partage, calendrier commun et gestion des taches."
)

pdf.set_font("Helvetica", "B", 10)
pdf.cell(0, 7, "Messagerie (Server-Sent Events)", ln=True)
pdf.workflow_block("""Colocataire                Backend                Autre colocataire
     |                          |                          |
     |-- GET /api/messages/     |                          |
     |   space/{id}/stream ---->|  Ouvre connexion SSE     |
     |<== evenements temps reel =|<== aussi connecte SSE ==|
     |                          |                          |
     |-- POST /api/messages/    |                          |
     |   space/{id} ----------->|-- Sauvegarde Message     |
     |   { content: "Salut !" } |-- Push event SSE ------->|
     |                          |              reçoit msg  |""")

pdf.set_font("Helvetica", "B", 10)
pdf.cell(0, 7, "Budget partage", ln=True)
pdf.workflow_block("""Colocataire                Backend
     |                          |
     |-- POST /api/budget ------>|  Ajoute une depense partagee
     |   { spaceId, label,      |  entre les membres selectionnes
     |     amount, paidById,    |
     |     splitAmong: [id1,id2]}|
     |<-- BudgetExpense creee   |
     |                          |
     |-- GET /api/budget/stats ->|  Total depense, part de chacun,
     |   ?spaceId=...           |  soldes (qui doit quoi a qui)""")

pdf.set_font("Helvetica", "B", 10)
pdf.cell(0, 7, "Calendrier commun", ln=True)
pdf.workflow_block("""Colocataire                Backend
     |                          |
     |-- POST /api/calendar ---->|  Cree evenement
     |   { title, date, time,   |  memberId="all" => tous voient
     |     color, memberId,     |  memberId=userId => personnel
     |     houseId: spaceId }   |
     |<-- CalendarEvent cree    |
     |                          |
     |-- GET /api/calendar ------>|  Tous evenements du groupe
     |   ?houseId=spaceId       |  (tries par date ASC)""")

pdf.set_font("Helvetica", "B", 10)
pdf.cell(0, 7, "Taches menageres", ln=True)
pdf.workflow_block("""Colocataire                Backend
     |                          |
     |-- POST /api/tasks ------->|  Cree une tache assignee
     |   { title, dueDate,      |
     |     assignedToId,        |
     |     houseId: spaceId }   |
     |<-- Task creee            |
     |                          |
     |-- PATCH /api/tasks/{id}/ |
     |   toggle ----------------->|  Marquer faite / a faire""")

# Phase 7 Admin
pdf.add_page()
pdf.sub_title("3.7  Phase 7 - Administration")
pdf.body_text(
    "L'administrateur dispose d'un tableau de bord complet pour gerer les utilisateurs, "
    "moderer les annonces et consulter les statistiques de la plateforme."
)
pdf.workflow_block("""Administrateur             Backend
     |                          |
     |-- GET /api/admin/dashboard ->|  Stats globales :
     |                          |  - nb utilisateurs (etudiants/travailleurs)
     |                          |  - annonces par statut
     |                          |  - repartition par ville
     |                          |  - activite recente
     |                          |
     |-- GET /api/admin/posts/  |
     |   pending ---------------->|  Annonces en attente
     |-- PUT .../approve ------->|  Approuver l'annonce
     |-- PUT .../reject -------->|  Rejeter avec motif
     |                          |
     |-- PUT /api/admin/users/  |
     |   {id}/toggle ----------->|  Activer / desactiver un compte
     |-- DELETE /api/admin/     |
     |   users/{id} ------------>|  Supprimer un utilisateur""")

# SECTION 4 : ENDPOINTS
pdf.add_page()
pdf.section_title("4", "Tableau des endpoints REST")

headers_ep = ["Module", "Prefixe URL", "Auth requise", "Admin"]
widths_ep = [38, 58, 28, 16]
pdf.table_header(headers_ep, widths_ep)
rows_ep = [
    ("Authentification", "/api/auth", "Non", "Non"),
    ("Utilisateurs", "/api/users", "Oui", "Partiel"),
    ("Annonces", "/api/posts", "Partiel", "Non"),
    ("Espaces coloc", "/api/spaces", "Oui", "Non"),
    ("Messagerie", "/api/messages", "Oui", "Non"),
    ("Budget", "/api/budget", "Oui", "Non"),
    ("Calendrier", "/api/calendar", "Partiel", "Non"),
    ("Taches", "/api/tasks", "Partiel", "Non"),
    ("Notifications", "/api/notifications", "Oui", "Non"),
    ("Matching", "/api/colocposts", "Oui", "Non"),
    ("Admin - Users", "/api/admin", "Oui", "Oui"),
    ("Admin - Posts", "/api/admin/posts", "Oui", "Oui"),
]
for i, row in enumerate(rows_ep):
    pdf.table_row(row, widths_ep, fill=(i % 2 == 0))
pdf.ln(6)

pdf.body_text("Principaux endpoints :")
pdf.ln(2)

modules = [
    ("POST /api/auth/register", "Inscription utilisateur"),
    ("POST /api/auth/verify-email", "Validation e-mail avec code"),
    ("POST /api/auth/login", "Connexion - retourne JWT + UserDto"),
    ("GET  /api/users/me", "Profil de l'utilisateur connecte"),
    ("PUT  /api/users/me/preferences", "Sauvegarde des preferences de coloc"),
    ("GET  /api/posts", "Liste des annonces (filtre ville/search)"),
    ("POST /api/posts/{id}/apply", "Soumettre une candidature"),
    ("PUT  /api/posts/{id}/candidatures/{uid}/status", "Accepter/Rejeter candidat"),
    ("GET  /api/spaces/mine", "Espace colocation de l'utilisateur"),
    ("POST /api/spaces/join", "Rejoindre un espace avec code"),
    ("GET  /api/messages/space/{id}/stream", "Flux SSE messages temps reel"),
    ("POST /api/messages/space/{id}", "Envoyer un message de groupe"),
    ("POST /api/budget", "Ajouter une depense partagee"),
    ("GET  /api/budget/stats", "Statistiques et soldes du budget"),
    ("POST /api/calendar", "Creer un evenement"),
    ("POST /api/tasks", "Creer une tache assignee"),
    ("PATCH /api/tasks/{id}/toggle", "Marquer tache done/undone"),
    ("GET  /api/notifications", "Notifications de l'utilisateur"),
    ("GET  /api/colocposts/matches", "Annonces compatibles (matching)"),
    ("GET  /api/admin/dashboard", "Tableau de bord administrateur"),
    ("PUT  /api/admin/posts/{id}/approve", "Approuver une annonce"),
]
for ep, desc in modules:
    pdf.set_font("Courier", "B", 8)
    pdf.cell(82, 5.5, s(ep))
    pdf.set_font("Helvetica", "", 9)
    pdf.cell(0, 5.5, "  " + s(desc), ln=True)

# SECTION 5 : SECURITE
pdf.add_page()
pdf.section_title("5", "Securite")
pdf.body_text(
    "Binomi utilise une securite multicouche pour proteger les donnees des utilisateurs :"
)

sec_items = [
    ("JWT (JSON Web Token)",
     "Chaque requete authentifiee doit porter le header Authorization: Bearer <token>. "
     "Expiration configurable (defaut 24h). Signe avec une cle secrete HMAC-SHA256."),
    ("BCrypt",
     "Les mots de passe ne sont jamais stockes en clair. BCrypt avec facteur de cout "
     "par defaut (strength 10) est utilise pour le hashage."),
    ("Verification e-mail",
     "A l'inscription, un code a 6 chiffres est envoye par SMTP. Le compte est inactif "
     "jusqu'a validation. Possibilite de renvoyer le code."),
    ("RBAC (Role-Based Access Control)",
     "Deux roles : ROLE_USER (acces standard) et ROLE_ADMIN (moderation, dashboard). "
     "Les endpoints admin verifient le role via @PreAuthorize."),
    ("CORS",
     "Configure pour autoriser uniquement les origines du frontend (localhost:3000). "
     "Les methodes, headers et credentials sont controles."),
    ("Upload securise",
     "Fichiers limites a 10 Mo. Les images sont servies depuis le dossier uploads/ "
     "via un endpoint statique. Validation du type MIME cote serveur."),
]
for title, desc in sec_items:
    pdf.set_font("Helvetica", "B", 10)
    pdf.cell(5, 6, "-", ln=False)
    pdf.cell(0, 6, s(title), ln=True)
    pdf.set_font("Helvetica", "", 9)
    pdf.set_x(pdf.l_margin + 6)
    pdf.multi_cell(0, 5, s(desc))
    pdf.ln(2)

# SECTION 6 : RELATIONS
pdf.section_title("6", "Relations entre collections")
pdf.body_text(
    "MongoDB est une base non relationnelle, mais les collections Binomi sont liees "
    "par des references d'identifiants (String ID). Voici le schema de dependances :"
)

pdf.code_block("""users (1) ------------------------------------------ (N) colocPost
  |  [proprietaireId, candidatureIds[]]                          |
  |                                                  [postId] ---|
  |                                                              |
  +---- (N) colocation_spaces [memberIds[]] --------- (1) colocPost
                   |
                   |  [spaceId / houseId]
                   |
                   +------ messages         (spaceId)
                   +------ budget_expenses  (spaceId)
                   +------ calendar_events  (houseId = spaceId)
                   +------ tasks            (houseId = spaceId)

users (1) ---------- (N) notifications    [userId]
users (1) ---------- (N) messages         [senderId / recipientId]
users (1) ---------- (N) budget_expenses  [paidById / splitAmong[]]
users (1) ---------- (N) tasks            [assignedToId / createdById]""")

pdf.ln(4)
pdf.body_text(
    "Note : houseId dans les collections calendar_events et tasks correspond a l'_id "
    "du ColocationSpace. Ce champ est nomme houseId cote frontend pour plus de lisibilite."
)

# SAUVEGARDE
output_path = r"c:\Users\itest\OneDrive\Bureau\Binomiiiii\binomi-main\WORKFLOW_BINOMI.pdf"
pdf.output(output_path)
print(f"PDF genere : {output_path}")
print(f"Nombre de pages : {pdf.page_no()}")
