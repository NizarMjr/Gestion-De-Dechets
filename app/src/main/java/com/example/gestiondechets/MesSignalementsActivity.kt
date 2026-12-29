package com.example.gestiondechets

import android.os.Bundle
import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.RecyclerView
import coil.load
import com.example.gestiondechets.databinding.ActivityMesSignalementsBinding
import com.example.gestiondechets.databinding.ItemSignalementBinding
import kotlinx.coroutines.launch
import retrofit2.HttpException
import java.io.IOException

class MesSignalementsActivity : AppCompatActivity() {
    private lateinit var binding: ActivityMesSignalementsBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMesSignalementsBinding.inflate(layoutInflater)
        setContentView(binding.root)
        binding.btnRetour.setOnClickListener { finish() }
        val token = getSharedPreferences("session", MODE_PRIVATE).getString("token", "")
        lifecycleScope.launch {
            try {
                val donnees = Api.service.mesSignalements("Bearer $token")
                binding.vide.text =
                    if (donnees.isEmpty()) "Aucun signalement" else "${donnees.size} signalement(s)"
                binding.liste.adapter = SignalementAdapter(donnees)
            } catch (ex: HttpException) {
                binding.vide.text =
                    if (ex.code() == 401) "Session expirée, reconnectez-vous"
                    else "Erreur ${ex.code()}"
            } catch (ex: IOException) {
                binding.vide.text = "Serveur inaccessible"
            }
        }
    }
}

class SignalementAdapter(private val donnees: List<Api.Signalement>) :
    RecyclerView.Adapter<SignalementAdapter.Vue>() {

    class Vue(val b: ItemSignalementBinding) : RecyclerView.ViewHolder(b.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) = Vue(
        ItemSignalementBinding.inflate(LayoutInflater.from(parent.context), parent, false)
    )

    override fun getItemCount() = donnees.size

    override fun onBindViewHolder(holder: Vue, position: Int) {
        val s = donnees[position]
        val statut = when (s.statut) {
            "en_attente" -> "🟠 En attente"
            "en_cours" -> "🔵 En cours"
            "traite" -> "🟢 Traité"
            else -> "🔴 Rejeté"
        }
        holder.b.description.text = s.description?.ifBlank { null } ?: "Sans description"
        holder.b.infos.text = "$statut  •  ${s.date_creation.take(10)}"
        holder.b.photo.load(s.photo?.let { Api.URL + it })
    }
}