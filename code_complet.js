import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, Pressable, FlatList, } from 'react-native';
type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};
export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
]);
const [libelle, setLibelle] = useState('');
const [montant, setMontant] = useState('');
const [categorie, setCategorie] = useState<Categorie>('Cours');
const [messageErreur, setMessageErreur] = useState('');
const [prochainId, setProchainId] = useState(5);
const [depenseEnEdition, setDepenseEnEdition] = useState<number | null>(null);
const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');

const depensesAffichees =
  filtre === 'Toutes'
    ? depenses
    : depenses.filter((depense) => !depense.validee);
const totalDepenses = depenses.reduce(
  (somme, depense) => somme + depense.montant, 0);
const montantValide = depenses
  .filter((depense) => depense.validee)
  .reduce((somme, depense) => somme + depense.montant, 0);
const montantAttente = depenses
  .filter((depense) => !depense.validee)
  .reduce((somme, depense) => somme + depense.montant, 0);

const budgetRestant = 200 - totalDepenses;
function commencerModification(depense: Depense) {
  setDepenseEnEdition(depense.id);
  setLibelle(depense.libelle);
  setMontant(String(depense.montant));
  setCategorie(depense.categorie);
  setMessageErreur('');
}

function annulerModification() {
  setDepenseEnEdition(null);
  setLibelle('');
  setMontant('');
  setCategorie('Cours');
  setMessageErreur('');
}
function changerStatut(id: number) {
  setDepenses((anciennes) =>
    anciennes.map((depense) =>
      depense.id === id
        ? { ...depense, validee: !depense.validee }
        : depense
    )
  );
}function supprimerDepense(id: number) {
  setDepenses((anciennes) =>
    anciennes.filter((depense) => depense.id !== id)
  );

  if (depenseEnEdition === id) {
    annulerModification();
  }
}
function ajouter() {
  const libellePropre = libelle.trim();
  const montantNormalise = montant.trim().replace(',', '.');
  const valeur = Number(montantNormalise);
  const decimales = montantNormalise.includes('.')
    ? montantNormalise.split('.')[1].length
    : 0;

  if (libellePropre.length === 0) {
    setMessageErreur('Veuillez saisir un libellé.');
    return;
  }

  if (
    montantNormalise.length === 0 ||
    !Number.isFinite(valeur) ||
    valeur <= 0
  ) {
    setMessageErreur('Veuillez saisir un montant positif valide.');
    return;
  }

  if (decimales > 2) {
    setMessageErreur('Le montant ne peut pas dépasser deux décimales.');
    return;
  }

  if (depenseEnEdition !== null) {
    setDepenses((anciennes) =>
      anciennes.map((depense) =>
        depense.id === depenseEnEdition
          ? {
              ...depense,
              libelle: libellePropre,
              montant: valeur,
              categorie,
            }
          : depense
      )
    );
    setDepenseEnEdition(null);
  } else {
    setDepenses((anciennes) => [
      ...anciennes,
      {
        id: prochainId,
        libelle: libellePropre,
        montant: valeur,
        categorie,
        validee: false,
      },
    ]);
    setProchainId((id) => id + 1);
  }

  setLibelle('');
  setMontant('');
  setCategorie('Cours');
  setMessageErreur('');
};
return(
  <View style={styles.container}>
    <FlatList
     data={depensesAffichees}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <View style={styles.carte}>
          <Text style={styles.libelleCarte}>
            {item.libelle} : {item.montant} MAD
          </Text>
          <Text>
            {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
          </Text>
          <Pressable
  onPress={() => changerStatut(item.id)}
  style={styles.bouton}
>
  <Text style={styles.texteBouton}>
    {item.validee ? 'Remettre en attente' : 'Valider'}
  </Text>
</Pressable>
<Pressable
  onPress={() => commencerModification(item)}
  style={styles.bouton}
>
  <Text style={styles.texteBouton}>Modifier</Text>
</Pressable>
<Pressable
  onPress={() => supprimerDepense(item.id)}
  style={styles.bouton}
>
  <Text style={styles.texteBouton}>Supprimer</Text>
</Pressable>
        </View>
)}
      ListHeaderComponent={
        <View style={styles.entete}>
          <Text style={styles.titre}>CampusBudget</Text>
<Text>Nombre de dépenses : {depenses.length}</Text>
<Text>Total : {totalDepenses} MAD</Text>
<Text>Validé : {montantValide} MAD</Text>
<Text>En attente : {montantAttente} MAD</Text>
<Text>
  {budgetRestant >= 0
    ? `Budget restant : ${budgetRestant} MAD`
    : `Budget dépassé de ${Math.abs(budgetRestant)} MAD`}
</Text>
          <TextInput
            placeholder="Libellé"
            value={libelle}
            onChangeText={setLibelle}
            style={styles.champ}
          />

          <TextInput
            placeholder="Montant (MAD)"
            value={montant}
            onChangeText={setMontant}
            keyboardType="decimal-pad"
            style={styles.champ}
          />

          <View style={styles.categories}>
            {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((option) => (
              <Pressable
                key={option}
                onPress={() => setCategorie(option)}
                style={
                  categorie === option
                    ? styles.categorieActive
                    : styles.categorie
                }
              >
                <Text>{option}</Text>
              </Pressable>
            ))}
            <View style={styles.categories}>
  <Pressable
    onPress={() => setFiltre('Toutes')}
    style={filtre === 'Toutes' ? styles.categorieActive : styles.categorie}
  >
    <Text>Toutes</Text>
  </Pressable>

  <Pressable
    onPress={() => setFiltre('En attente')}
    style={filtre === 'En attente' ? styles.categorieActive : styles.categorie}
  >
    <Text>En attente</Text>
  </Pressable>
</View>
          </View>

          {messageErreur.length > 0 && (
            <Text style={styles.erreur}>{messageErreur}</Text>
          )}

          <Pressable onPress={ajouter} style={styles.bouton}>
            <Text style={styles.texteBouton}>{depenseEnEdition === null ? 'Ajouter' : 'Enregistrer'}</Text>
          </Pressable>
          {depenseEnEdition !== null && (
  <Pressable onPress={annulerModification} style={styles.bouton}>
    <Text style={styles.texteBouton}>Annuler</Text>
  </Pressable>
)}
        </View>
      }
      ListEmptyComponent={
        <Text style={styles.vide}>Aucune dépense pour le moment.</Text>
      }
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
    />

    <StatusBar style="auto" />
  </View>
)};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 45,
  },
  contenu: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  entete: {
    marginBottom: 14,
  },
  titre: {
    fontSize: 27,
    fontWeight: '700',
    marginBottom: 16,
  },
  champ: {
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 9,
    backgroundColor: 'white',
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 10,
  },
  categories: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  categorie: {
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  categorieActive: {
    backgroundColor: '#E7F0FF',
    borderWidth: 1,
    borderColor: '#003796',
    borderRadius: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  bouton: {
    backgroundColor: '#003796',
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
  },
  texteBouton: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  erreur: {
    color: '#B00020',
    marginBottom: 10,
  },
  carte: {
    backgroundColor: 'white',
    borderRadius: 11,
    padding: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  libelleCarte: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  vide: {
    textAlign: 'center',
    marginTop: 25,
  },
});
