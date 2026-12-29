package com.example.gestiondechets

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.os.Bundle
import android.widget.Toast
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.FileProvider
import androidx.lifecycle.lifecycleScope
import com.example.gestiondechets.databinding.ActivitySignalerBinding
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.toRequestBody
import retrofit2.HttpException
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.IOException

class SignalerActivity : AppCompatActivity() {
    private lateinit var binding: ActivitySignalerBinding
    private var photo: Uri? = null
    private var photoCamera: Uri? = null
    private var latitude: Double? = null
    private var longitude: Double? = null

    private val camera = registerForActivityResult(ActivityResultContracts.TakePicture()) { ok ->
        if (ok) afficher(photoCamera)
    }
    private val galerie = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) {
        if (it != null) afficher(it)
    }
    private val permission =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { r ->
            if (r.values.any { it }) localiser() else message("Localisation refusée")
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySignalerBinding.inflate(layoutInflater)
        setContentView(binding.root)
        binding.btnAnnuler.setOnClickListener { finish() }
        binding.btnRetour.setOnClickListener { finish() }
        savedInstanceState?.let { etat ->
            photoCamera = etat.getString("camera")?.let(Uri::parse)
            etat.getString("photo")?.let { afficher(Uri.parse(it)) }
            if (etat.containsKey("lat")) position(etat.getDouble("lat"), etat.getDouble("lng"))
        }

        binding.btnCamera.setOnClickListener {
            val fichier = File(cacheDir, "photo_${System.currentTimeMillis()}.jpg")
            val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", fichier)
            photoCamera = uri
            camera.launch(uri)
        }
        binding.btnGalerie.setOnClickListener {
            galerie.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
        }
        binding.btnPosition.setOnClickListener {
            permission.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION,
                Manifest.permission.ACCESS_COARSE_LOCATION))
        }
        binding.btnEnvoyer.setOnClickListener { envoyer() }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putString("photo", photo?.toString())
        outState.putString("camera", photoCamera?.toString())
        latitude?.let { outState.putDouble("lat", it) }
        longitude?.let { outState.putDouble("lng", it) }
    }

    private fun afficher(uri: Uri?) {
        photo = uri
        binding.apercu.setImageURI(uri)
    }

    private fun position(lat: Double, lng: Double) {
        latitude = lat
        longitude = lng
        binding.txtPosition.text = "📍 %.5f, %.5f".format(lat, lng)
    }

    @SuppressLint("MissingPermission")
    private fun localiser() {
        binding.txtPosition.text = "Recherche de la position…"
        LocationServices.getFusedLocationProviderClient(this)
            .getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, null)
            .addOnSuccessListener {
                if (it != null) position(it.latitude, it.longitude)
                else binding.txtPosition.text = "Position introuvable, activez le GPS"
            }
            .addOnFailureListener { binding.txtPosition.text = "Erreur de localisation" }
    }

    // Réduit la photo, la redresse et la convertit en JPEG
    private fun preparer(uri: Uri): ByteArray {
        fun ouvrir() = contentResolver.openInputStream(uri) ?: throw IOException("Photo illisible")
        val options = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        ouvrir().use { BitmapFactory.decodeStream(it, null, options) }
        var reduction = 1
        while (maxOf(options.outWidth, options.outHeight) / reduction > 1600) reduction *= 2
        val image = ouvrir().use {
            BitmapFactory.decodeStream(it, null,
                BitmapFactory.Options().apply { inSampleSize = reduction })
        } ?: throw IOException("Photo illisible")
        val angle = ouvrir().use {
            when (ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)) {
                ExifInterface.ORIENTATION_ROTATE_90 -> 90f
                ExifInterface.ORIENTATION_ROTATE_180 -> 180f
                ExifInterface.ORIENTATION_ROTATE_270 -> 270f
                else -> 0f
            }
        }
        val droite = Bitmap.createBitmap(image, 0, 0, image.width, image.height,
            Matrix().apply { postRotate(angle) }, true)
        return ByteArrayOutputStream().also {
            droite.compress(Bitmap.CompressFormat.JPEG, 80, it)
        }.toByteArray()
    }

    private fun envoyer() {
        val uri = photo
        val lat = latitude
        val lng = longitude
        if (uri == null || lat == null || lng == null) {
            message("Ajoutez une photo et la position")
            return
        }
        val token = getSharedPreferences("session", MODE_PRIVATE).getString("token", "")
        val description = binding.description.text.toString().trim()
        binding.btnEnvoyer.isEnabled = false
        lifecycleScope.launch {
            try {
                val octets = withContext(Dispatchers.IO) { preparer(uri) }
                val partie = MultipartBody.Part.createFormData(
                    "photo", "photo.jpg", octets.toRequestBody("image/jpeg".toMediaType()))
                val texte = "text/plain".toMediaType()
                Api.service.signaler("Bearer $token", partie, mapOf(
                    "description" to description.toRequestBody(texte),
                    "latitude" to lat.toString().toRequestBody(texte),
                    "longitude" to lng.toString().toRequestBody(texte)))
                message("Signalement envoyé ✅")
                finish()
            } catch (ex: HttpException) {
                if (ex.code() == 401) reconnecter() else message("Erreur ${ex.code()}")
            } catch (ex: IOException) {
                android.util.Log.e("API", "Erreur d'envoi", ex)
                message("Envoi impossible")
            } finally {
                binding.btnEnvoyer.isEnabled = true
            }
        }
    }

    private fun reconnecter() {
        getSharedPreferences("session", MODE_PRIVATE).edit().clear().apply()
        startActivity(Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK))
    }

    private fun message(texte: String) =
        Toast.makeText(this, texte, Toast.LENGTH_SHORT).show()
}
