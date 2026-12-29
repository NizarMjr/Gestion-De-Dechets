package com.example.gestiondechets

import okhttp3.MultipartBody
import okhttp3.RequestBody
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Header
import retrofit2.http.Multipart
import retrofit2.http.POST
import retrofit2.http.Part
import retrofit2.http.PartMap

data class Inscription(val nom: String, val email: String, val mot_de_passe: String)
data class Connexion(val email: String, val mot_de_passe: String)
data class Session(val token: String, val nom: String, val role: String)
data class Profil(val id: Int, val nom: String, val email: String, val role: String)
data class Point(
    val id: Int, val nom: String, val adresse: String?,
    val latitude: Double, val longitude: Double, val categories: String?
)


interface ApiService {
    @POST("auth/inscription")
    suspend fun inscrire(@Body corps: Inscription)

    @POST("auth/connexion")
    suspend fun connecter(@Body corps: Connexion): Session

    @GET("auth/profil")
    suspend fun profil(@Header("Authorization") auth: String): Profil

    @Multipart
    @POST("signalements")
    suspend fun signaler(
        @Header("Authorization") auth: String,
        @Part photo: MultipartBody.Part,
        @PartMap champs: Map<String, @JvmSuppressWildcards RequestBody>
    )
    @GET("signalements")
    suspend fun mesSignalements(@Header("Authorization") auth: String): List<Api.Signalement>
    @GET("points")
    suspend fun points(@Header("Authorization") auth: String): List<Point>
}

object Api {
    // Avec "adb reverse tcp:3000 tcp:3000"
    const val URL = "http://127.0.0.1:3000/"
    data class Signalement(
        val id: Int,
        val description: String?,
        val photo: String?,
        val statut: String,
        val date_creation: String
    )
    val service: ApiService by lazy {
        Retrofit.Builder()
            .baseUrl(URL)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(ApiService::class.java)
    }
}
