package com.example.gestiondechets

import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.POST

data class Inscription(val nom: String, val email: String, val mot_de_passe: String)
data class Connexion(val email: String, val mot_de_passe: String)
data class Session(val token: String, val nom: String, val role: String)
data class Profil(val id: Int, val nom: String, val email: String, val role: String)

interface ApiService {
    @POST("auth/inscription")
    suspend fun inscrire(@Body corps: Inscription)

    @POST("auth/connexion")
    suspend fun connecter(@Body corps: Connexion): Session

    @GET("auth/profil")
    suspend fun profil(@Header("Authorization") auth: String): Profil
}

object Api {
    // Avec "adb reverse tcp:3000 tcp:3000"
    private const val URL = "http://127.0.0.1:3000/"

    val service: ApiService by lazy {
        Retrofit.Builder()
            .baseUrl(URL)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(ApiService::class.java)
    }
}
