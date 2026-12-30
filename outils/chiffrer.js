// Chiffre le jeu (fichier gardé hors du site) vers soiree/jeu.bin pour les soirées à durée limitée.
// Usage : LE98_CLE=<clé base64url> node outils/chiffrer.js <jeu.html>   (sans LE98_CLE : crée une clé et l'affiche)
// La clé ne doit jamais être ajoutée au dépôt : elle n'existe que dans le lien de l'hôte.
const fs=require('fs'),path=require('path'),c=require('crypto'),root=path.join(__dirname,'..');
let h=fs.readFileSync(process.argv[2],'utf8');
const rep=(a,b)=>{if(h.split(a).length!==2)throw new Error('Repère introuvable ou en double : '+a);h=h.replace(a,()=>b)};
rep("window.top===window&&window.mqtt","window.mqtt");           // le jeu tourne dans un cadre
rep("localStorage.getItem('le98')","localStorage.getItem('le98s')"); // sauvegarde à part, effacée à la fin
rep("localStorage.setItem('le98',","localStorage.setItem('le98s',");
rep("'le98v1/'","'le98s1/'");                                    // salons séparés de la version publique
const cle=process.env.LE98_CLE?Buffer.from(process.env.LE98_CLE,'base64url'):c.randomBytes(32);
if(cle.length!==32)throw new Error('Clé invalide');
const iv=c.randomBytes(12),x=c.createCipheriv('aes-256-gcm',cle,iv);
fs.writeFileSync(path.join(root,'soiree/jeu.bin'),Buffer.concat([iv,x.update(h,'utf8'),x.final(),x.getAuthTag()]));
if(!process.env.LE98_CLE)console.log(cle.toString('base64url'));
