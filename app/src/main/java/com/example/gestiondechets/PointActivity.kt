package com.example.gestiondechets

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.location.Location
import android.net.Uri
import android.os.Bundle
import android.view.LayoutInflater
import android.view.ViewGroup
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.RecyclerView
import com.example.gestiondechets.databinding.ActivityPointsBinding
import com.example.gestiondechets.databinding.ItemPointBinding
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import kotlinx.coroutines.launch
import retrofit2.HttpException
import java.io.IOException

class PointsActivity : AppCompatActivity() {
    private lateinit var binding: ActivityPointsBinding
    private var points = listOf<Point>()
    private var ici: Location? = null

    private val permission =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { r ->
            if (r.values.any { it }) localiser()
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityPointsBinding.inflate(layoutInflater)
        setContentView(binding.root)
        binding.btnRetour.setOnClickListener { finish() }

        val token = getSharedPreferences("session", MODE_PRIVATE).getString("token", "")
        lifecycleScope.launch {
            try {
                points = Api.service.points("Bearer $token")
                afficher()
                permission.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION))
            } catch (ex: HttpException) {
                message("Erreur ${ex.code()}")
            } catch (ex: IOException) {
                message("Serveur inaccessible")
            }
        }
    }

    @SuppressLint("MissingPermission")
    private fun localiser() {
        LocationServices.getFusedLocationProviderClient(this)
            .getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, null)
            .addOnSuccessListener { ici = it; afficher() }
    }

    private fun distance(p: Point): Float? = ici?.let {
        val resultat = FloatArray(1)
        Location.distanceBetween(it.latitude, it.longitude, p.latitude, p.longitude, resultat)
        resultat[0]
    }

    private fun afficher() {
        val tries = if (ici == null) points else points.sortedBy { distance(it) }
        binding.titre.text = "Points de collecte (${tries.size})"
        binding.liste.adapter = PointAdapter(tries, ::distance, ::ouvrirCarte)
    }

    private fun ouvrirCarte(p: Point) {
        val position = "${p.latitude},${p.longitude}"
        val uri = Uri.parse("geo:$position?q=$position(${Uri.encode(p.nom)})")
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (ex: ActivityNotFoundException) {
            message("Aucune application de cartes")
        }
    }

    private fun message(texte: String) =
        Toast.makeText(this, texte, Toast.LENGTH_SHORT).show()
}

class PointAdapter(
    private val points: List<Point>,
    private val distance: (Point) -> Float?,
    private val carte: (Point) -> Unit
) : RecyclerView.Adapter<PointAdapter.Vue>() {

    class Vue(val b: ItemPointBinding) : RecyclerView.ViewHolder(b.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        Vue(ItemPointBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun getItemCount() = points.size

    override fun onBindViewHolder(holder: Vue, position: Int) {
        val p = points[position]
        val km = distance(p)?.let { "\n📍 %.1f km".format(it / 1000) } ?: ""
        holder.b.nom.text = p.nom
        holder.b.details.text =
            "${p.adresse ?: ""}\n♻️ ${p.categories ?: "Non précisé"}$km"
        holder.b.btnCarte.setOnClickListener { carte(p) }
    }
}