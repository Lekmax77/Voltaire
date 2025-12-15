# VoltAIre - Assistant IA Confidentiel pour VS Code

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![VS Code](https://img.shields.io/badge/VS%20Code-1.108%2B-blue.svg)](https://code.visualstudio.com/)
[![Based on GitHub Copilot](https://img.shields.io/badge/Based%20on-GitHub%20Copilot-purple.svg)](https://github.com/features/copilot)

**VoltAIre** est un fork de **GitHub Copilot Chat** modifié pour offrir un assistant de programmation IA qui met l'accent sur la **confidentialité absolue** et la **souveraineté des données**. Connectez-le à vos propres serveurs IA (vLLM, Claude) pour garder le contrôle total de votre code.

🔒 **Confidentialité 100%** • 🎯 **vLLM & Claude** • 🇫🇷 **Souverain** • 🏢 **Entreprise & Gouvernement**

---

## 🎯 Pourquoi VoltAIre ?

### Problème avec GitHub Copilot
- ❌ Votre code transite par les serveurs Microsoft/GitHub
- ❌ Impossible d'utiliser 100% hors-ligne
- ❌ Dépendance à un abonnement cloud
- ❌ Télémétrie obligatoire
- ❌ Pas de contrôle sur le modèle IA utilisé

### Solution VoltAIre
- ✅ **Zero cloud** : Votre code ne quitte jamais votre infrastructure
- ✅ **vLLM local** : Support des modèles Llama, Mistral, DeepSeek, etc.
- ✅ **Claude compatible** : Option Anthropic Claude pour usage personnel
- ✅ **Zero télémétrie** : Aucun tracking, aucune donnée envoyée
- ✅ **Network Guard** : Blocage actif des requêtes non autorisées
- ✅ **Open Source** : Code auditable, fork de GitHub Copilot Chat

---

## 🏢 Cas d'Usage

### 🔐 Mode Gouvernement (Maximum Sécurité)
**Pour:** Défense, Gouvernements, Entreprises sensibles, R&D confidentielle

**Configuration:**
- Provider: **vLLM local uniquement**
- Network Guard: **Blocage strict activé**
- Télémétrie: **Désactivée**
- Git Integration: **GitLab privé seulement**

**Garanties:**
- 🔒 Code 100% en interne
- 🚫 Aucune requête externe possible
- 📡 Zero phone-home
- 🛡️ Isolation réseau complète

---

### 💼 Mode Standard (Équilibré)
**Pour:** PME, Développeurs indépendants, Startups

**Configuration:**
- Provider: **Claude API ou vLLM**
- Network Guard: **Blocage Microsoft/GitHub**
- Télémétrie: **Désactivée**
- Git Integration: **GitHub.com autorisé (metadata only)**

**Garanties:**
- ✅ Code vers Claude (chiffré TLS)
- 🚫 Pas de tracking Microsoft
- 📊 Optionnel: metadata GitHub (pas de code)

---

## ✨ Fonctionnalités Préservées

### 💬 Chat Intelligent
- ✅ Conversation contextuelle avec votre code
- ✅ Support multi-fichiers et projets complets
- ✅ Streaming des réponses
- ✅ Génération de tests automatique

### 🔧 Outils de Développement
- ✅ **Agent Mode** : Tâches multi-étapes autonomes
- ✅ **Inline Editing** : Édition en langage naturel
- ✅ **Context Gathering** : Analyse workspace locale
- ✅ **Semantic Search** : Recherche sémantique (local WASM)
- ✅ **Code Actions** : Quick fixes et refactoring

### 🆕 Fonctionnalités Ajoutées
- 🆕 **Network Guard** : Firewall applicatif intégré
- 🆕 **Multi-provider** : vLLM ET Claude au choix
- 🆕 **GitLab Support** : Intégration GitLab privé
- 🆕 **Config-based Auth** : Pas d'OAuth GitHub

---

## 🚀 Installation Rapide

### Prérequis
- **Visual Studio Code 1.108.0+**
- **Node.js 22.14.0+**
- Un serveur vLLM OU une clé API Claude

### Étape 1 : Installer l'Extension
```bash
# Télécharger le .vsix depuis les releases
code --install-extension voltaire-1.0.0.vsix
```

### Étape 2 : Choisir votre Configuration
Ouvrir VS Code Settings (Cmd+,) → Extensions → VoltAIre

---

## ⚙️ Guides de Configuration

### 📘 Scénario 1 : Défense / Gouvernement (vLLM Privé + GitLab)

**Infrastructure:**
```
┌─────────────────┐      ┌──────────────┐      ┌─────────────────┐
│   VS Code       │──────▶│ vLLM Server  │      │ GitLab Privé    │
│   + VoltAIre    │ LAN   │ (Port 8000)  │      │ (gitlab.local)  │
└─────────────────┘      └──────────────┘      └─────────────────┘
   100% Interne              Llama 3.1          Repos Internes
```

**Configuration VS Code (`settings.json`):**
```json
{
  "voltaire.provider": "vllm",
  "voltaire.vllm.endpoint": "http://192.168.1.100:8000",
  "voltaire.vllm.model": "meta-llama/Llama-3.1-70B-Instruct",
  "voltaire.securityMode": "government",
  "voltaire.networkGuard.enabled": true,
  "voltaire.networkGuard.allowedHosts": [
    "192.168.1.100",
    "gitlab.company.local"
  ],
  
  "voltaire.github.enabled": false,
  "voltaire.gitlab.enabled": true,
  "voltaire.gitlab.endpoint": "https://gitlab.company.local",
  "voltaire.gitlab.token": "glpat-xxxxxxxxxxxx",
  "voltaire.gitlab.sshKeyPath": "~/.ssh/gitlab_company"
}
```

**Démarrer vLLM:**
```bash
# Sur le serveur vLLM
docker run -d \
  --gpus all \
  -p 8000:8000 \
  vllm/vllm-openai:latest \
  --model meta-llama/Llama-3.1-70B-Instruct \
  --max-model-len 8192
```

**Tester:**
```bash
# Vérifier vLLM
curl http://192.168.1.100:8000/v1/models

# Dans VS Code
Cmd+I → "Explain this function"
```

**Commandes Git disponibles:**
```
/gitlab show recent MRs              # Liste Merge Requests
/gitlab who authored file.ts         # Contributeurs
/gitlab find issues about auth       # Recherche issues
```

---

### 📗 Scénario 2 : PME / Startup (vLLM Local + GitHub)

**Infrastructure:**
```
┌─────────────────┐      ┌──────────────┐      ┌─────────────────┐
│   VS Code       │──────▶│ vLLM Local   │  ┌──▶│ GitHub.com      │
│   + VoltAIre    │ Local │ (localhost)  │  │   │ (metadata only) │
└─────────────────┘      └──────────────┘  │   └─────────────────┘
   Code local            Mistral 7B       API Metadata
```

**Configuration:**
```json
{
  "voltaire.provider": "vllm",
  "voltaire.vllm.endpoint": "http://localhost:8000",
  "voltaire.vllm.model": "mistralai/Mistral-7B-Instruct-v0.3",
  "voltaire.securityMode": "standard",
  "voltaire.networkGuard.enabled": true,
  
  "voltaire.github.enabled": true,
  "voltaire.github.token": "ghp_xxxxxxxxxxxx",
  "voltaire.gitlab.enabled": false
}
```

**Démarrer vLLM local:**
```bash
# macOS / Linux
docker run -d \
  --gpus all \
  -p 8000:8000 \
  vllm/vllm-openai:latest \
  --model mistralai/Mistral-7B-Instruct-v0.3

# Windows WSL2
wsl docker run ...
```

**Créer GitHub Token:**
1. Aller sur https://github.com/settings/tokens
2. New token (classic)
3. Scopes: `repo`, `read:org`
4. Copier le token dans settings

**Commandes disponibles:**
```
/github show recent PRs in this repo
/github who committed src/auth.ts
/github find issues about performance
```

---

### 📙 Scénario 3 : Développeur Solo (Claude API)

**Infrastructure:**
```
┌─────────────────┐      
│   VS Code       │──────▶ api.anthropic.com
│   + VoltAIre    │ HTTPS  (Claude API)
└─────────────────┘      
   Code → Claude          
```

**Configuration:**
```json
{
  "voltaire.provider": "claude",
  "voltaire.claude.apiKey": "sk-ant-api03-xxxxxx",
  "voltaire.claude.model": "claude-sonnet-4-20250514",
  "voltaire.securityMode": "standard",
  "voltaire.networkGuard.enabled": true,
  
  "voltaire.github.enabled": true,
  "voltaire.github.token": "ghp_xxxxxxxxxxxx"
}
```

**Obtenir Clé Claude:**
1. Créer compte sur https://console.anthropic.com
2. API Keys → Create Key
3. Copier la clé dans settings

**Modèles Claude disponibles:**
- `claude-opus-4-5-20251101` (le plus puissant)
- `claude-sonnet-4-20250514` (équilibré, recommandé)
- `claude-3-5-sonnet-20241022` (rapide)

---

## 🔧 Configuration Détaillée

### Settings Principaux

#### **Provider (obligatoire)**
```json
{
  "voltaire.provider": "vllm" | "claude"
}
```

#### **vLLM Configuration**
```json
{
  "voltaire.vllm.endpoint": "http://localhost:8000",
  "voltaire.vllm.model": "meta-llama/Llama-3.1-70B-Instruct",
  "voltaire.vllm.temperature": 0.7,
  "voltaire.vllm.maxTokens": 4096
}
```

#### **Claude Configuration**
```json
{
  "voltaire.claude.apiKey": "sk-ant-api03-...",
  "voltaire.claude.model": "claude-sonnet-4-20250514",
  "voltaire.claude.temperature": 0.7,
  "voltaire.claude.maxTokens": 8192
}
```

#### **Security Mode**
```json
{
  "voltaire.securityMode": "standard" | "government"
}
```

**Différences:**
| Setting | Standard | Government |
|---------|----------|------------|
| Provider | vLLM ou Claude | vLLM uniquement |
| Network Guard | Optionnel | Obligatoire |
| GitHub API | Autorisable | Bloqué |
| Claude API | Autorisé | Bloqué |
| GitLab privé | Autorisé | Autorisé |

#### **Network Guard**
```json
{
  "voltaire.networkGuard.enabled": true,
  "voltaire.networkGuard.allowedHosts": [
    "192.168.1.100",        // vLLM server
    "gitlab.company.local"  // GitLab privé
  ]
}
```

**Domaines bloqués par défaut:**
- `github.com`
- `api.github.com`
- `copilot-proxy.githubusercontent.com`
- `microsoft.com`
- `visualstudio.com`
- `azure.com`

#### **GitHub Integration**
```json
{
  "voltaire.github.enabled": true,
  "voltaire.github.token": "ghp_xxxxxxxxxxxx"
}
```

**⚠️ Important:**
- N'envoie PAS votre code à GitHub
- Fetch uniquement metadata (PRs, issues, commits)
- Désactivé automatiquement en mode `government`

**Commandes disponibles:**
```
/github show recent PRs
/github list issues assigned to me
/github who last modified this file
```

#### **GitLab Integration**
```json
{
  "voltaire.gitlab.enabled": true,
  "voltaire.gitlab.endpoint": "https://gitlab.company.local",
  "voltaire.gitlab.token": "glpat-xxxxxxxxxxxx",
  "voltaire.gitlab.sshKeyPath": "~/.ssh/gitlab_company"
}
```

**Créer GitLab Token:**
1. Aller sur `{votre-gitlab}/profile/personal_access_tokens`
2. Name: `voltaire`
3. Scopes: `api`, `read_api`, `read_repository`
4. Create token

**SSH Key (optionnel):**
Utilisé uniquement pour Git push/pull, pas pour l'API VoltAIre.
```bash
# Générer clé SSH si besoin
ssh-keygen -t ed25519 -C "voltaire@company" -f ~/.ssh/gitlab_company

# Ajouter à GitLab
cat ~/.ssh/gitlab_company.pub
# Copier dans GitLab → Settings → SSH Keys
```

**Commandes disponibles:**
```
/gitlab show recent MRs
/gitlab list my issues  
/gitlab who committed src/auth.ts
/gitlab find MRs about authentication
```

---

## 🔒 Garanties de Confidentialité

### Ce qui est BLOQUÉ par NetworkGuard
✅ Tous les appels vers:
- GitHub (authentification, tokens, proxy Copilot)
- Microsoft (télémétrie, services Azure)
- Toute URL non whitelistée en mode `government`

### Ce qui est AUTORISÉ (selon config)
✅ Mode Standard:
- Claude API (`api.anthropic.com`)
- GitHub API (`api.github.com`) si `github.enabled: true`
- vLLM endpoint (selon config)

✅ Mode Government:
- vLLM endpoint uniquement
- GitLab privé (selon config)
- Rien d'autre

### Télémétrie
🚫 **Zero télémétrie par défaut**
- Remplacé par `VoltaireNullTelemetryService`
- Aucun event envoyé à Microsoft/GitHub
- Pas de tracking d'usage
- Pas de crash reports automatiques

---

## 🆚 Comparaison GitHub Copilot vs VoltAIre

| Fonctionnalité | GitHub Copilot | VoltAIre |
|----------------|----------------|----------|
| **Provider IA** | GPT-4 (Microsoft) | vLLM/Claude (votre choix) |
| **Confidentialité Code** | ❌ Transit par GitHub | ✅ 100% local ou Claude |
| **Offline** | ❌ Impossible | ✅ Possible (vLLM) |
| **Télémétrie** | ✅ Obligatoire | ❌ Désactivée |
| **Authentification** | GitHub OAuth | Config locale |
| **Network Guard** | ❌ Absent | ✅ Intégré |
| **GitLab Privé** | ❌ Non supporté | ✅ Supporté |
| **Chat** | ✅ | ✅ |
| **Inline Edit** | ✅ | ✅ |
| **Agent Mode** | ✅ | ✅ |
| **Context Gathering** | ✅ | ✅ |
| **Semantic Search** | ✅ | ✅ (local WASM) |
| **GitHub `/github`** | ✅ | ✅ (optionnel) |
| **GitLab `/gitlab`** | ❌ | ✅ (nouveau) |
| **Prix** | $10-20/mois | Gratuit + coût infra |

---

## 📚 Documentation Complète

### Structure du Projet
```
voltaire/
├── src/voltaire/          # Code VoltAIre
│   ├── providers/         # vLLM, Claude
│   ├── security/          # NetworkGuard
│   ├── auth/              # Auth locale
│   ├── chat/              # ChatMLFetcher
│   └── telemetry/         # Null telemetry
├── package.json           # Config extension
└── README.md              # Ce fichier
```

### Fichiers de Config Créés
```json
// settings.json
{
  "voltaire.*": "...",           // Settings VoltAIre
  "github.copilot.*": "..."      // Settings héritées (certaines désactivées)
}
```

### Logs & Debug
```bash
# Ouvrir Developer Tools
Cmd+Shift+P → "Developer: Toggle Developer Tools"

# Console logs
[VoltAIre] Initializing...
[VoltAIre] Provider Manager initialized
[VoltAIre] Security Mode: government
[VoltAIre] Global fetch guard installed
[NetworkGuard] Configuration loaded: {...}
```

---

## 🚨 Troubleshooting

### Erreur: "Failed to connect to vLLM"
**Vérifier:**
```bash
# vLLM est-il démarré ?
curl http://localhost:8000/v1/models

# Firewall bloque-t-il le port 8000 ?
telnet localhost 8000

# vLLM logs
docker logs <container-id>
```

**Solution:**
```json
{
  "voltaire.vllm.endpoint": "http://localhost:8000",  // Vérifier URL
  "voltaire.networkGuard.allowedHosts": ["localhost"] // Whitelist
}
```

---

### Erreur: "NetworkGuard blocked request"
**Message:**
```
🚫 NetworkGuard: Blocked unauthorized request to api.github.com
Security Mode: government
```

**Cause:** Mode `government` bloque tout sauf vLLM/GitLab privé

**Solutions:**
1. **Si besoin GitHub:** Passer en mode `standard`
   ```json
   {
     "voltaire.securityMode": "standard",
     "voltaire.github.enabled": true
   }
   ```

2. **Si intentionnel:** C'est le comportement normal en mode government

---

### Erreur: "Invalid Claude API key"
**Vérifier:**
- Clé commence par `sk-ant-api03-`
- Pas d'espaces avant/après
- Compte Anthropic actif avec crédit

**Obtenir nouvelle clé:**
https://console.anthropic.com/settings/keys

---

### `/gitlab` ne fonctionne pas
**Vérifier:**
```json
{
  "voltaire.gitlab.enabled": true,           // Activé ?
  "voltaire.gitlab.endpoint": "https://...", // URL correcte ?
  "voltaire.gitlab.token": "glpat-...",      // Token valide ?
  "voltaire.networkGuard.allowedHosts": [    // Whitelisté ?
    "gitlab.company.local"
  ]
}
```

**Tester token:**
```bash
curl https://gitlab.company.local/api/v4/user \
  -H "PRIVATE-TOKEN: glpat-xxxx"
```

---

## 🤝 Contribution

VoltAIre est un fork de **GitHub Copilot Chat v0.36.0**.

### License
MIT License - Voir [LICENSE.txt](LICENSE.txt)

### Crédits
- Base: [GitHub Copilot Chat](https://github.com/features/copilot) par Microsoft
- Fork: VoltAIre modifications pour confidentialité

---

## 📞 Support

### Issues
- Bugs: Ouvrir une issue sur le repo
- Questions: Discussion section

### Documentation Additionnelle
- [ANALYSE_APPELS_API.md](ANALYSE_APPELS_API.md) - Liste complète des appels réseau
- [MODIFICATIONS_DETAILLEES.md](MODIFICATIONS_DETAILLEES.md) - Changements vs Copilot
- [VOLTAIRE_CHANGES.md](VOLTAIRE_CHANGES.md) - Historique des modifications

---

## 🗺️ Roadmap

### ✅ Version 1.0 (Actuelle)
- ✅ Support vLLM
- ✅ Support Claude
- ✅ NetworkGuard
- ✅ Mode Government
- ✅ GitLab Integration (settings)
- ✅ Zero télémétrie

### 🔜 Version 1.1
- 🔜 Implémentation `/gitlab` command
- 🔜 Support OpenAI compatible endpoints
- 🔜 UI pour GitLab MR viewer
- 🔜 Support Ollama
- 🔜 Metriques locales (opt-in)

### 🔮 Version 2.0
- 🔮 Support multi-repo
- 🔮 Cache embeddings local
- 🔮 RAG sur documentation interne
- 🔮 Support Azure DevOps

---

## ⚖️ Legal

VoltAIre est un fork indépendant de GitHub Copilot Chat, créé à des fins de confidentialité et souveraineté des données. Non affilié à Microsoft ou GitHub.

**Usage:**
- ✅ Usage personnel et commercial autorisé
- ✅ Modification et distribution autorisée
- ⚠️ Aucune garantie fournie (AS IS)

---

**Fait avec 🇫🇷 pour la souveraineté numérique**

VoltAIre v1.0.0 - Décembre 2025
- Aucune donnée envoyée hors de votre réseau
- Nécessite un serveur vLLM local
- Idéal pour code sensible ou réglementé

### `standard` - Équilibre
- Connexions chiffrées (TLS)
- Vous choisissez le provider
- Adapté à la plupart des cas d'usage

### `minimal` - Fonctionnalités Réduites
- Minimum de communication réseau
- Fonctionnalités de base uniquement

---

## 📚 Utilisation

### Commandes Principales

| Commande | Raccourci | Description |
|----------|-----------|-------------|
| `voltaire.chat.openUserPreferences` | - | Ouvrir les préférences |
| `voltaire.git.generateCommitMessage` | - | Générer un message de commit |
| `voltaire.terminal.explainTerminalLastCommand` | - | Expliquer la dernière commande |
| `voltaire.terminal.fixTerminalLastCommand` | - | Corriger une erreur terminal |
| `voltaire.tests.fixTestFailure` | - | Corriger un test qui échoue |

### Raccourcis Clavier
- **Cmd/Ctrl + I** : Ouvrir le chat VoltAIre
- **Cmd/Ctrl + Shift + I** : Chat en ligne (inline)

---

## 🏗️ Architecture Technique

### Stack
- **Frontend** : TypeScript, VS Code Extension API
- **Build** : esbuild (compilation ultra-rapide)
- **Providers** : Abstraction multi-provider (Claude, OpenAI, vLLM)
- **Sécurité** : Isolation réseau, chiffrement TLS

### Structure du Projet
```
Voltaire/
├── src/
│   ├── extension/          # Code extension VS Code
│   ├── platform/           # Services plateforme
│   │   ├── chat/          # Gestion du chat
│   │   ├── configuration/ # Configuration
│   │   ├── telemetry/     # Télémétrie (désactivable)
│   │   └── ...
│   └── providers/          # Implémentations providers
├── dist/                   # Code compilé
├── package.json            # Manifest extension
└── README.md              # Ce fichier
```

---

## 🔄 Migration depuis GitHub Copilot

VoltAIre est conçu pour remplacer GitHub Copilot avec une meilleure confidentialité :

### Changements de Configuration
```json
// Avant (GitHub Copilot)
"github.copilot.enable": true
"github.copilot.advanced.debug": false

// Après (VoltAIre)
"voltaire.enable": true
"voltaire.advanced.debug": false
```

### Compatibilité
- ✅ Toutes les fonctionnalités de chat
- ✅ Génération de code
- ✅ Complétion intelligente
- ✅ Revue de code
- ✅ Génération de tests

---

## 🤝 Contribution

VoltAIre est un projet open source. Les contributions sont les bienvenues !

### Développement Local
```bash
# Cloner le repo
git clone https://github.com/votre-org/voltaire.git
cd voltaire

# Installer les dépendances
npm install

# Compiler
node .esbuild.ts

# Packager
npx @vscode/vsce package
```

### Guidelines
- Code en TypeScript
- Tests unitaires requis
- Documentation en français
- Respect des standards VS Code

---

## 📄 Licence & Attributions

### Licence
VoltAIre est distribué sous licence **MIT**. Voir [LICENSE](LICENSE.txt) pour plus de détails.

```
MIT License

Copyright (c) 2024-2025 Lekmax Industries

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Attributions

VoltAIre est un fork de **GitHub Copilot Chat**, développé originalement par Microsoft/GitHub.

#### Projet Original
- **Nom** : GitHub Copilot Chat Extension
- **Auteur** : Microsoft Corporation
- **Licence** : Propriétaire (usage limité au code d'extension VS Code)
- **Repository** : https://github.com/microsoft/vscode-copilot-chat

#### Modifications Principales
VoltAIre apporte les modifications suivantes par rapport au projet original :

1. **Support Multi-Provider**
   - Ajout de vLLM (modèles open source locaux)
   - Support Claude (Anthropic)
   - Support OpenAI
   - Architecture abstraite de providers

2. **Focus Confidentialité**
   - Mode strict sans connexion externe
   - Télémétrie désactivable
   - Isolation réseau configurable
   - Audit de sécurité complet

3. **Localisation Française**
   - Interface entièrement en français
   - Messages d'erreur traduits
   - Documentation adaptée

4. **Rebranding Complet**
   - Identité VoltAIre
   - Configuration `voltaire.*`
   - Commandes rebrandées

#### Dépendances Principales

##### Runtime
- **vscode** : VS Code Extension API (^1.95.0)
  - Licence : MIT
  - https://github.com/microsoft/vscode

- **@anthropic-ai/sdk** : Claude API Client
  - Licence : MIT
  - https://github.com/anthropics/anthropic-sdk-typescript

##### Build & Dev
- **esbuild** : Bundler ultra-rapide
  - Licence : MIT
  - https://github.com/evanw/esbuild

- **typescript** : TypeScript compiler
  - Licence : Apache-2.0
  - https://github.com/microsoft/TypeScript

- **@vscode/vsce** : VS Code Extension Manager
  - Licence : MIT
  - https://github.com/microsoft/vscode-vsce

#### Remerciements

- **Microsoft/GitHub** : Pour le projet original GitHub Copilot Chat
- **Anthropic** : Pour l'API Claude et la documentation
- **Meta AI** : Pour les modèles Llama open source
- **Mistral AI** : Pour les modèles Mistral
- **Communauté vLLM** : Pour l'infrastructure de serving LLM

---

## 🌐 Ressources

### Documentation
- **Site web** : [malek-gatoufi.fr](https://malek-gatoufi.fr)
- **Guide de configuration** : [docs/configuration.md](docs/configuration.md)
- **Guide vLLM** : [docs/vllm-setup.md](docs/vllm-setup.md)

### Support
- **Email** : contact@malek-gatoufi.fr
- **Issues** : [GitHub Issues](https://github.com/votre-org/voltaire/issues)

### Provider APIs
- **Claude** : [docs.anthropic.com](https://docs.anthropic.com)
- **vLLM** : [docs.vllm.ai](https://docs.vllm.ai)
- **OpenAI** : [platform.openai.com](https://platform.openai.com)

---

## 🎖️ Crédits

### Développé par
**Lekmax Industries**
- Site web : [malek-gatoufi.fr](https://malek-gatoufi.fr)
- Email : contact@malek-gatoufi.fr

### Maintenu par
La communauté open source francophone

---

## 📋 Changelog

### Version 1.0.0 (Décembre 2024)
- 🎉 Release initiale
- ✅ Support Claude, OpenAI, vLLM
- ✅ Interface en français
- ✅ Mode strict de confidentialité
- ✅ Migration depuis GitHub Copilot
- ✅ Documentation complète

---

## ⚠️ Avertissements Légaux

### Utilisation Commerciale
VoltAIre peut être utilisé librement dans un contexte commercial, sous réserve des termes de la licence MIT.

### Providers Tiers
L'utilisation de VoltAIre avec des providers tiers (Claude, OpenAI) est soumise aux conditions d'utilisation de ces services. Consultez leurs documentations respectives.

### Code Sensible
Pour du code hautement sensible ou réglementé, utilisez le mode `strict` avec un serveur vLLM local pour garantir qu'aucune donnée ne quitte votre infrastructure.

### Garanties
VoltAIre est fourni "TEL QUEL", sans garantie d'aucune sorte. Voir la licence MIT pour plus de détails.

---

## 🚀 Roadmap

### À venir
- [ ] Support Azure OpenAI
- [ ] Support Google Gemini
- [ ] Mode hors ligne complet
- [ ] Intégration GitLab CI/CD
- [ ] Plugin JetBrains
- [ ] Extension VSCodium

### En cours
- [x] Support vLLM
- [x] Support Claude
- [x] Interface française
- [x] Documentation complète

---

**Fait avec ❤️ en France 🇫🇷 par Lekmax Industries**

*VoltAIre - Votre code, vos serveurs, votre confidentialité.*
