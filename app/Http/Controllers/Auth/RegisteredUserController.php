<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Providers\RouteServiceProvider;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $cleanPhone = preg_replace('/[^0-9]/', '', (string)$request->phone_number);

        $request->validate([
            'name' => 'required|string|max:255',
            'phone_number' => [
                'required',
                'string',
                'min:9',
                'max:16',
                function ($attribute, $value, $fail) use ($cleanPhone) {
                    $exists = User::where('phone_number', $value)
                        ->orWhere('phone_number', $cleanPhone)
                        ->exists();
                    if ($exists) {
                        $fail('Nomor HP ini sudah terdaftar.');
                    }
                },
            ],
            'email' => 'nullable|string|email|max:255|unique:' . User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'terms' => 'accepted',
        ], [
            'phone_number.required' => 'Nomor HP wajib diisi.',
            'phone_number.min' => 'Nomor HP minimal 9 digit.',
            'terms.accepted' => 'Anda harus menyetujui Syarat dan Ketentuan.',
        ]);

        $email = $request->filled('email') ? trim($request->email) : ($cleanPhone . '@batamteknik.com');

        $user = User::create([
            'name' => $request->name,
            'phone_number' => $cleanPhone,
            'email' => $email,
            'password' => Hash::make($request->password),
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect('/');
    }
}
