package com.example.gestiondechets

import android.os.Bundle
import android.view.View
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.example.gestiondechets.databinding.FragmentAccueilBinding
import com.example.gestiondechets.databinding.FragmentProfilBinding
import kotlinx.coroutines.launch
import retrofit2.HttpException
import java.io.IOException

private fun Fragment.chargerProfil(afficher: (Profil) -> Unit) {
    val activite = requireActivity() as HomeActivity
    viewLifecycleOwner.lifecycleScope.launch {
        try {
            afficher(Api.service.profil("Bearer ${activite.token()}"))
        } catch (ex: HttpException) {
            if (ex.code() == 401) activite.deconnecter()
        } catch (ex: IOException) {
            activite.message("Serveur inaccessible")
        }
    }
}

class AccueilFragment : Fragment(R.layout.fragment_accueil) {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        val b = FragmentAccueilBinding.bind(view)
        chargerProfil { b.bienvenue.text = "Bonjour ${it.nom} 👋" }
    }
}

class ProfilFragment : Fragment(R.layout.fragment_profil) {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        val b = FragmentProfilBinding.bind(view)
        b.btnDeconnexion.setOnClickListener { (requireActivity() as HomeActivity).deconnecter() }
        chargerProfil {
            b.nom.text = it.nom
            b.email.text = it.email
        }
    }
}