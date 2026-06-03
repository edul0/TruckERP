import React, { useState } from 'react';
import { TruckIcon } from './icons/TruckIcon';
import { LogIn } from 'lucide-react';

interface LoginProps {
    onLogin: (username: string, password: string) => void;
    error: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, error }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [emailOrPhone, setEmailOrPhone] = useState('');
    const [resetSent, setResetSent] = useState(false);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onLogin(username, password);
    };

    const handleResetPassword = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // Here we'd send email or whatsapp via backend API
        console.log("Send reset link to: ", emailOrPhone);
        setResetSent(true);
    };

    if (isForgotPassword) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100">
                <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-xl text-center">
                    <TruckIcon className="h-16 w-16 text-blue-600 mx-auto" />
                    <h2 className="mt-6 text-2xl font-bold text-gray-900">Recuperar Senha</h2>
                    
                    {resetSent ? (
                        <div className="bg-emerald-50 text-emerald-700 p-4 rounded-lg">
                            <p className="font-bold">Link Enviado!</p>
                            <p className="text-sm mt-1">Enviamos instruções de recuperação para <strong>{emailOrPhone}</strong> via E-mail / WhatsApp.</p>
                            <button 
                                onClick={() => { setIsForgotPassword(false); setResetSent(false); setEmailOrPhone(''); }}
                                className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 w-full"
                            >
                                Voltar ao Login
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className="text-sm text-gray-600">
                                Digite seu E-mail ou WhatsApp cadastrado para receber um link de recuperação.
                            </p>
                            <form className="mt-4 space-y-4" onSubmit={handleResetPassword}>
                                <input
                                    type="text"
                                    required
                                    value={emailOrPhone}
                                    onChange={(e) => setEmailOrPhone(e.target.value)}
                                    className="block w-full px-3 py-3 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                                    placeholder="E-mail ou WhatsApp (Ex: 11999999999)"
                                />
                                <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none">
                                    Enviar Link
                                </button>
                                <button type="button" onClick={() => setIsForgotPassword(false)} className="w-full text-sm text-gray-600 hover:text-blue-600">
                                    Voltar
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-xl">
                <div className="flex flex-col items-center">
                    <TruckIcon className="h-20 w-20 text-blue-600" />
                    <h2 className="mt-6 text-3xl font-bold text-center text-gray-900">
                        FrotaPro
                    </h2>
                    <p className="mt-2 text-sm text-center text-gray-600">
                        Acesse o sistema de gerenciamento
                    </p>
                </div>
                
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4 rounded-md shadow-sm">
                        <div>
                            <label htmlFor="username" className="sr-only">Usuário</label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="relative block w-full px-3 py-3 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                                placeholder="Usuário"
                            />
                        </div>
                        <div>
                            <label htmlFor="password"className="sr-only">Senha</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="relative block w-full px-3 py-3 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                                placeholder="Senha"
                            />
                        </div>
                    </div>
                    
                    {error && (
                        <div className="p-3 text-sm text-center text-red-700 bg-red-100 rounded-md">
                            {error}
                        </div>
                    )}

                    <div>
                        <button type="submit" className="relative flex justify-center w-full px-4 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md group hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            Entrar
                        </button>
                    </div>
                    <div className="text-center mt-4">
                        <button type="button" onClick={() => setIsForgotPassword(true)} className="text-sm text-blue-600 hover:text-blue-500 font-medium">
                            Esqueci minha senha
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;