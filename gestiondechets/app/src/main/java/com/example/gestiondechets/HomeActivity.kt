package com.example.gestiondechets

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.gestiondechets.databinding.ActivityHomeBinding
import kotlinx.coroutines.launch
import retrofit2.HttpException
import java.io.IOException

class HomeActivity : AppCompatActivity() {
    private lateinit var binding: ActivityHomeBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val token = getSharedPreferences("session", MODE_PRIVATE).getString("token", null)
        if (token == null) {
            deconnecter()
            return
        }
        binding = ActivityHomeBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnDeconnexion.setOnClickListener { deconnecter() }
        listOf(binding.carteSignaler, binding.carteSuivi, binding.cartePoints).forEach {
            it.setOnClickListener { message("Bientôt disponible") }
        }

        lifecycleScope.launch {
            try {
                val profil = Api.service.profil("Bearer $token")
                binding.bienvenue.text = "Bonjour ${profil.nom} 👋"
            } catch (ex: HttpException) {
                if (ex.code() == 401) deconnecter() else message("Erreur ${ex.code()}")
            } catch (ex: IOException) {
                message("Serveur inaccessible")
            }
        }
    }

    private fun deconnecter() {
        getSharedPreferences("session", MODE_PRIVATE).edit().clear().apply()
        startActivity(Intent(this, MainActivity::class.java))
        finish()
    }

    private fun message(texte: String) =
        Toast.makeText(this, texte, Toast.LENGTH_SHORT).show()
}
