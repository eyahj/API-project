'use client';

import { useState } from 'react';
import { Link } from '@/i18n/routing';
import { useRouter } from '@/i18n/routing';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, User as UserIcon, Mail, Lock, Calendar, HeartPulse } from 'lucide-react';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    date_of_birth: '',
    filiere: 'public' as const
  });
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await register(formData);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Échec de l'inscription");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full shadow-lg border-slate-200">
      <CardHeader className="space-y-1 text-center pb-8 border-b border-slate-50">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <HeartPulse className="text-primary w-6 h-6" />
        </div>
        <CardTitle className="text-2xl font-bold text-slate-900">Créer un compte</CardTitle>
        <CardDescription className="text-slate-500">
          Rejoignez-nous pour gérer vos soins et remboursements
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6 pt-8">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-4 rounded-lg flex items-start gap-3 border border-red-100">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Prénom</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="first_name"
                  name="first_name"
                  placeholder="Amine"
                  className="pl-10"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Nom</Label>
              <Input
                id="last_name"
                name="last_name"
                placeholder="Ben Salah"
                value={formData.last_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="amine@exemple.com"
                className="pl-10"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Mot de passe</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                className="pl-10"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date_of_birth" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Date de naissance</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  id="date_of_birth"
                  name="date_of_birth"
                  type="date"
                  className="pl-10"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="filiere" className="text-xs font-bold uppercase text-slate-500 tracking-wider">Filière de soins</Label>
              <select
                id="filiere"
                name="filiere"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={formData.filiere}
                onChange={handleChange}
                required
              >
                <option value="public">Filière Publique</option>
                <option value="private">Filière Privée</option>
                <option value="reimbursement">Système de Remboursement</option>
              </select>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4 pt-4 pb-8">
          <Button type="submit" className="w-full h-11 bg-primary hover:bg-primary/90 shadow-md" disabled={isLoading}>
            {isLoading ? <Spinner className="mr-2" size="sm" /> : null}
            Créer mon compte
          </Button>
          <div className="text-sm text-center text-slate-500">
            Vous avez déjà un compte ?{' '}
            <Link href="/auth/login" className="text-primary font-semibold hover:underline">
              Se connecter
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
