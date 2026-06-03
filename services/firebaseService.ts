import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Expense, Driver, User } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const COMPANY_ID = 'frotapro_main';

interface UserData {
    expenses: Expense[];
    drivers: Driver[];
    users: User[];
}

export const fetchUserData = async (): Promise<UserData> => {
    console.log(`Buscando dados na nuvem da empresa principal...`);
    try {
        const accountDocRef = doc(db, 'erp_accounts', COMPANY_ID);
        const docSnap = await getDoc(accountDocRef);
        
        if (docSnap.exists()) {
            return docSnap.data() as UserData;
        } else {
             return {
                expenses: [],
                drivers: [],
                users: [{ id: 'admin_id', username: 'admin', password: 'admin', role: 'admin' }]
            };
        }
    } catch (e) {
        console.error("Erro ao buscar dados do Firestore:", e);
        return {
            expenses: [],
            drivers: [],
            users: []
        };
    }
};

export const saveUserData = async (data: UserData): Promise<void> => {
    console.log(`Salvando blob de dados no Firestore para a empresa principal...`);
    try {
        const accountDocRef = doc(db, 'erp_accounts', COMPANY_ID);
        await setDoc(accountDocRef, data, { merge: true });
        console.log("Dados salvos com sucesso na nuvem!");
    } catch (e) {
        console.error("Erro ao gravar dados no Firestore:", e);
    }
};
