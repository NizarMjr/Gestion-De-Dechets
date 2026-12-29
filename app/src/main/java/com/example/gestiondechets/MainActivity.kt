package com.example.gestiondechets

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.example.gestiondechets.databinding.ActivityMainBinding
import kotlinx.coroutines.launch
import retrofit2.HttpException
import java.io.IOException

class MainActivity : AppCompatActivity() {
    private lateinit var binding: ActivityMainBinding
    private var inscription = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Déjà connecté : aller directement à l'accueil
        if (getSharedPreferences("session", MODE_PRIVATE).contains("token")) {
            ouvrirAccueil()
            return
        }
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnMode.setOnClickListener {
            inscription = !inscription
            binding.blocNom.visibility = if (inscription) View.VISIBLE else View.GONE
            binding.btnValider.text = if (inscription) "S'inscrire" else "Se connecter"
            binding.btnMode.text = if (inscription) "J'ai déjà un compte" else "Créer un compte"
        }
        binding.btnValider.setOnClickListener { valider() }
    }

    private fun valider() {
        val n = binding.nom.text.toString().trim()
        val e = binding.email.text.toString().trim()
        val m = binding.motDePasse.text.toString()
        if (e.isEmpty() || m.isEmpty() || (inscription && n.isEmpty())) {
            message("Remplissez tous les champs")
            return
        }
        binding.btnValider.isEnabled = false
        lifecycleScope.launch {
            try {
                if (inscription) Api.service.inscrire(Inscription(n, e, m))
                val session = Api.service.connecter(Connexion(e, m))
                getSharedPreferences("session", MODE_PRIVATE).edit()
                    .putString("token", session.token).apply()
                ouvrirAccueil()
            } catch (ex: HttpException) {
                message(when (ex.code()) {
                    401 -> "Email ou mot de passe incorrect"
                    409 -> "Email déjà utilisé"
                    else -> "Erreur ${ex.code()}"
                })
            } catch (ex: IOException) {
                message("Serveur inaccessible")
            } finally {
                binding.btnValider.isEnabled = true
            }
        }
    }

    private fun ouvrirAccueil() {
        startActivity(Intent(this, HomeActivity::class.java))
        finish()
    }

    private fun message(texte: String) =
        Toast.makeText(this, texte, Toast.LENGTH_SHORT).show()
}
