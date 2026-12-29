package com.example.gestiondechets

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
import com.example.gestiondechets.databinding.ActivityHomeBinding

class HomeActivity : AppCompatActivity() {
    private lateinit var binding: ActivityHomeBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (token() == null) {
            deconnecter()
            return
        }
        binding = ActivityHomeBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.barre.setOnItemSelectedListener {
            when (it.itemId) {
                R.id.nav_accueil -> montrer(AccueilFragment())
                R.id.nav_profil -> montrer(ProfilFragment())
                R.id.nav_signalements -> ouvrir(MesSignalementsActivity::class.java)
                R.id.nav_points -> ouvrir(PointsActivity::class.java)
                else -> false
            }
        }
        binding.btnSignaler.setOnClickListener { ouvrir(SignalerActivity::class.java) }
        if (savedInstanceState == null) montrer(AccueilFragment())
    }

    private fun montrer(fragment: Fragment): Boolean {
        supportFragmentManager.beginTransaction().replace(R.id.contenu, fragment).commit()
        return true
    }

    // false : l'onglet actuel reste sélectionné
    private fun ouvrir(ecran: Class<*>): Boolean {
        startActivity(Intent(this, ecran))
        return false
    }

    fun token() = getSharedPreferences("session", MODE_PRIVATE).getString("token", null)

    fun deconnecter() {
        getSharedPreferences("session", MODE_PRIVATE).edit().clear().apply()
        startActivity(Intent(this, MainActivity::class.java))
        finish()
    }

    fun message(texte: String) = Toast.makeText(this, texte, Toast.LENGTH_SHORT).show()
}