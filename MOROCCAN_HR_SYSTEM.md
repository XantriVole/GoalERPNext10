# 🇲🇦 Système RH Marocain - Construction

## Vue d'Ensemble

J'ai créé un **système RH professionnel adapté au secteur de la construction au Maroc** avec:
- ✅ Cycles de paie de **15 jours** (1-15 et 16-fin du mois)
- ✅ Calcul automatique: **Tarif journalier ÷ 9 heures = Tarif horaire**
- ✅ Suivi des **heures supplémentaires** au-delà de la journée normale
- ✅ Intégration complète: **Ouvriers → Pointage → Feuille de Temps → Paie**
- ✅ Fonctions de construction marocaines (Maçon, Ferrailleur, etc.)

---

## 📋 Structure du Système

### 1. **Onglet Ouvriers** (Workers)

**Fonction:** Gérer la liste des ouvriers avec leurs informations et tarifs

**Informations enregistrées:**
- Prénom et Nom
- CIN (Carte d'Identité Nationale)
- N° CNSS (Caisse Nationale de Sécurité Sociale)
- **Fonction** (dropdown avec 9 rôles):
  - Maçon (Mason)
  - Ferrailleur (Steel Fixer)
  - Menuisier (Carpenter)
  - Plombier (Plumber)
  - Électricien (Electrician)
  - Peintre (Painter)
  - Manœuvre (Laborer)
  - Chauffeur (Driver)
  - Chef de Chantier (Foreman)
- **Tarif Journalier** (DH/jour)
- **Tarif Horaire** (calculé automatiquement: tarif/9)
- Date d'embauche

**Actions:**
- ➕ Ajouter un ouvrier
- 🗑️ Supprimer un ouvrier
- Voir tous les détails dans un tableau

---

### 2. **Onglet Pointage** (Attendance)

**Fonction:** Enregistrer la présence quotidienne + heures supplémentaires

**Formulaire d'enregistrement:**
- Sélectionner l'ouvrier (dropdown)
- Date du pointage
- Statut: ✓ Présent ou ✗ Absent
- **Heures Supplémentaires:** 0, 0.5, 1, 1.5, 2, etc.
  - *Au-delà de 9h normales*
- Notes (optionnel)

**Tableau historique:**
- Date (avec jour de la semaine)
- Nom de l'ouvrier
- Badge de présence (vert) ou absence (rouge)
- Heures supplémentaires
- Notes
- Action supprimer

**Exemple:**
```
Mer, 20 Nov | Ahmed BENNANI | ✓ Présent | +2h | Travail prolongé
Jeu, 21 Nov | Mohammed ALAMI | ✓ Présent | +1.5h | Finition urgente
Ven, 22 Nov | Youssef IDRISSI | ✗ Absent | - | Congé maladie
```

---

### 3. **Onglet Feuille de Temps** (Timesheet)

**Fonction:** Vue d'ensemble du cycle de 15 jours pour chaque ouvrier

**Affichage par ouvrier:**
- Carte individuelle pour chaque ouvrier
- Nom, fonction, tarifs
- **Grille de 15 jours** avec:
  - Date (JJ/MM)
  - ✓ ou heures supp. si présent
  - "Absent" si absent
  - Fond vert pour présent, rouge pour absent

**Statistiques par ouvrier:**
- Nombre de jours présents
- Total heures supplémentaires

**Exemple visuel:**
```
Ahmed BENNANI - Maçon
200 DH/jour • 22.22 DH/heure

[01/11] ✓  [02/11] ✓  [03/11] +2h  [04/11] ✓  [05/11] Absent
[06/11] ✓  [07/11] +1h [08/11] ✓   [09/11] ✓  [10/11] +1.5h
...

12 jours présents • 4.5h supplémentaires
```

---

### 4. **Onglet Paie** (Payroll) - Cycle de 15 Jours

**Fonction:** Calculs automatiques de la paie pour le cycle actuel

**Formule de calcul:**
```
Tarif Horaire = Tarif Journalier ÷ 9 heures

Salaire de Base = Jours Présents × Tarif Journalier
Paie H. Supp. = Heures Supplémentaires × Tarif Horaire
TOTAL = Salaire Base + Paie H. Supp.
```

**Tableau de paie:**
| Ouvrier | Fonction | Tarif/J | Tarif/H | Jours | H.Supp | Salaire Base | H.Supp | **TOTAL** |
|---------|----------|---------|---------|-------|---------|--------------|--------|-----------|
| Ahmed BENNANI | Maçon | 200 DH | 22.22 DH | 12 | 4.5h | 2,400.00 DH | 100.00 DH | **2,500.00 DH** |
| Mohammed ALAMI | Ferrailleur | 220 DH | 24.44 DH | 13 | 3h | 2,860.00 DH | 73.33 DH | **2,933.33 DH** |

**Cartes récapitulatives:**
- 💰 Salaires de Base: Total de tous les salaires base
- ⏰ Heures Supplémentaires: Total paiement H. supp.
- ✅ Total à Payer: Somme totale pour le cycle

---

## 🔄 Workflow Intégré

### Étape 1: Ajouter un Ouvrier
1. Aller dans **Ouvriers**
2. Cliquer "Ajouter Ouvrier"
3. Remplir: Nom, CIN, CNSS, **Fonction**, **Tarif Journalier**
4. Le tarif horaire se calcule automatiquement

### Étape 2: Enregistrer le Pointage Quotidien
1. Chaque jour, aller dans **Pointage**
2. Sélectionner l'ouvrier
3. Marquer Présent/Absent
4. Ajouter heures supplémentaires (si applicable)
5. Enregistrer

### Étape 3: Voir la Feuille de Temps
1. Aller dans **Feuille de Temps**
2. Voir tous les ouvriers avec leur grille de 15 jours
3. Vérifier présences et heures supplémentaires

### Étape 4: Calculer la Paie
1. Aller dans **Paie (15j)**
2. Le système calcule automatiquement:
   - Jours travaillés
   - Heures supplémentaires
   - Salaire base
   - Prime heures supp.
   - **Total à payer**
3. Voir le total général pour tous les ouvriers

---

## 💡 Exemples de Calcul

### Exemple 1: Ouvrier Temps Complet
```
Ouvrier: Ahmed BENNANI - Maçon
Tarif journalier: 200 DH
Tarif horaire: 200 ÷ 9 = 22.22 DH/h

Cycle 1-15 Nov:
- 12 jours présents
- 4.5 heures supplémentaires

Calcul:
Salaire base = 12 × 200 = 2,400.00 DH
H. supp. = 4.5 × 22.22 = 100.00 DH
TOTAL = 2,500.00 DH
```

### Exemple 2: Ouvrier avec Beaucoup d'H. Supp.
```
Ouvrier: Mohammed ALAMI - Ferrailleur
Tarif journalier: 220 DH
Tarif horaire: 220 ÷ 9 = 24.44 DH/h

Cycle 16-30 Nov:
- 14 jours présents
- 8 heures supplémentaires

Calcul:
Salaire base = 14 × 220 = 3,080.00 DH
H. supp. = 8 × 24.44 = 195.56 DH
TOTAL = 3,275.56 DH
```

### Exemple 3: Ouvrier Partiel
```
Ouvrier: Youssef IDRISSI - Manœuvre
Tarif journalier: 150 DH
Tarif horaire: 150 ÷ 9 = 16.67 DH/h

Cycle 1-15 Nov:
- 8 jours présents (7 jours absents)
- 1 heure supplémentaire

Calcul:
Salaire base = 8 × 150 = 1,200.00 DH
H. supp. = 1 × 16.67 = 16.67 DH
TOTAL = 1,216.67 DH
```

---

## 🎯 Caractéristiques Professionnelles

### ✅ Cycle de 15 Jours
- Détection automatique du cycle actuel (1-15 ou 16-fin)
- Affichage de la période dans les cartes

### ✅ Fonctions Marocaines
- 9 rôles de construction standards
- Labels en français
- Badges colorés pour identification

### ✅ Calculs Automatiques
- Tarif horaire calculé (÷ 9)
- Totaux par ouvrier
- Total général
- Pas de saisie manuelle des calculs

### ✅ Interface Bilingue
- Français pour le système
- Support RTL pour l'arabe (hérité)
- Format de date français (JJ/MM/AAAA)

### ✅ Design Professionnel
- Cartes avec gradients
- Badges colorés par statut
- Tableaux avec alternance de couleurs
- Responsive (desktop + mobile)

---

## 📊 Données Affichées dans les Cartes Supérieures

1. **Total Ouvriers** (bleu)
   - Nombre d'ouvriers actifs
   - Clique pour aller à l'onglet Ouvriers

2. **Pointages Aujourd'hui** (vert)
   - Nombre de pointages du jour
   - Clique pour aller à l'onglet Pointage

3. **Cycle Actuel** (violet)
   - Période de 15 jours en cours
   - Format: 01 Nov - 15 Nov

4. **Montant Total** (orange)
   - Total à payer ce cycle
   - Calcul en temps réel
   - Clique pour aller à l'onglet Paie

---

## 🚀 Prochaines Étapes Possibles

Pour rendre le système encore plus complet:

1. **Intégration Backend:**
   - Sauvegarder dans la base de données
   - API pour CRUD ouvriers/pointages

2. **Export Excel:**
   - Exporter feuilles de temps
   - Exporter bulletins de paie

3. **Rapports:**
   - Rapport mensuel (2 cycles)
   - Historique par ouvrier
   - Statistiques de présence

4. **Avancés:**
   - Congés payés
   - Primes et déductions
   - Avances sur salaire
   - Signature électronique

---

## ✨ Points Forts du Système

✅ **Adapté au Maroc:** Cycles 15 jours, fonctions locales  
✅ **Pas de Doublons:** Une seule source pour chaque fonction  
✅ **Intégré:** Les ouvriers alimentent le pointage, qui alimente la paie  
✅ **Automatique:** Tous les calculs sont faits automatiquement  
✅ **Professional:** Design moderne et interface claire  
✅ **Simple:** Facile à utiliser pour les chefs de chantier  

---

## 🎓 Comment Utiliser

### Pour démarrer:
1. Naviguez vers la page **RH** dans votre application
2. Commencez par ajouter des ouvriers dans l'onglet **Ouvriers**
3. Chaque jour, enregistrez les pointages dans **Pointage**
4. Consultez la **Feuille de Temps** pour suivre le cycle
5. À la fin du cycle, consultez la **Paie** pour les paiements

**Le système est maintenant prêt à l'emploi! 🎉**
